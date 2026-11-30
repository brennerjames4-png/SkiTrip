import Foundation
import AVFoundation
import WatchConnectivity
import Capacitor

// Two small in-app Capacitor plugins used by turn-by-turn guidance (source/app/nav.js).
// They are registered in MainViewController.capacitorDidLoad(), so JS reaches them as
// window.Capacitor.Plugins.NavVoice and window.Capacitor.Plugins.WatchBridge.

// MARK: - NavVoice: spoken cues through the phone's audio route (speaker, AirPods, car)
//
// AVSpeechSynthesizer on a .playback / .voicePrompt audio session with .duckOthers, so music dips while a cue is
// spoken and comes back afterwards (the session is deactivated with .notifyOthersOnDeactivation). With the "audio"
// background mode (Info.plist) it keeps speaking while the screen is locked; nav.js keeps receiving positions in the
// background through the background-geolocation watcher it starts while directions are on.
@objc(NavVoicePlugin)
public class NavVoicePlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "NavVoicePlugin"
    public let jsName = "NavVoice"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]

    private let synth = AVSpeechSynthesizer()
    private var deactivateWork: DispatchWorkItem?

    override public func load() {
        synth.delegate = self
    }

    // speak({text, rate?, lang?}) - rate is AVSpeechUtterance's 0...1 scale (default 0.52), lang a BCP-47 code (default en-GB)
    @objc func speak(_ call: CAPPluginCall) {
        guard let text = call.getString("text"), !text.isEmpty else {
            call.reject("text is required")
            return
        }
        let rate = Float(call.getDouble("rate") ?? 0.52)
        let lang = call.getString("lang") ?? "en-GB"
        DispatchQueue.main.async {
            self.deactivateWork?.cancel()
            let session = AVAudioSession.sharedInstance()
            do {
                try session.setCategory(.playback, mode: .voicePrompt, options: [.duckOthers, .interruptSpokenAudioAndMixWithOthers])
                try session.setActive(true)
            } catch {
                CAPLog.print("NavVoice: audio session error \(error)")
            }
            let u = AVSpeechUtterance(string: text)
            u.voice = AVSpeechSynthesisVoice(language: lang) ?? AVSpeechSynthesisVoice(language: "en-US")
            u.rate = max(AVSpeechUtteranceMinimumSpeechRate, min(AVSpeechUtteranceMaximumSpeechRate, rate))
            u.preUtteranceDelay = 0.05
            self.synth.speak(u)
            call.resolve()
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.synth.stopSpeaking(at: .immediate)
            self.scheduleDeactivate(after: 0)
            call.resolve()
        }
    }

    // Give the music its volume back once nothing more is queued.
    private func scheduleDeactivate(after delay: Double) {
        deactivateWork?.cancel()
        let work = DispatchWorkItem { [weak self] in
            guard let self = self, !self.synth.isSpeaking else { return }
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
        deactivateWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: work)
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        scheduleDeactivate(after: 0.4)
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        scheduleDeactivate(after: 0.4)
    }
}

// MARK: - WatchBridge: phone → Apple Watch over WatchConnectivity
//
// send(msg) takes the nav message defined in nav.js, for example
//   {type:'nav', active:true, icon:'fork-left', text:'Fork left onto 12 Spinale', distance_m:30, cue:'ahead', seq:7}
//   {type:'nav', active:false, seq:8}
// Every message goes out as the application context (the latest state, delivered whenever the watch app next runs)
// and, when the watch app is reachable, also as an immediate message so the wrist tap lands at the cue.
@objc(WatchBridgePlugin)
public class WatchBridgePlugin: CAPPlugin, CAPBridgedPlugin, WCSessionDelegate {
    public let identifier = "WatchBridgePlugin"
    public let jsName = "WatchBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise)
    ]

    private var pending: [String: Any]?

    override public func load() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    // Only property-list values can cross to the watch.
    private func clean(_ d: [String: Any]) -> [String: Any] {
        var out: [String: Any] = [:]
        for (k, v) in d {
            switch v {
            case let s as String: out[k] = s
            case let n as NSNumber: out[k] = n
            case let b as Bool: out[k] = b
            case let i as Int: out[k] = i
            case let x as Double: out[k] = x
            default: continue
            }
        }
        return out
    }

    @objc func send(_ call: CAPPluginCall) {
        guard WCSession.isSupported() else {
            call.resolve(["sent": false, "reason": "unsupported"])
            return
        }
        let msg = clean(call.options as? [String: Any] ?? [:])
        let s = WCSession.default
        guard s.activationState == .activated else {
            pending = msg
            call.resolve(["sent": false, "reason": "activating"])
            return
        }
        call.resolve(deliver(msg, on: s))
    }

    @objc func status(_ call: CAPPluginCall) {
        guard WCSession.isSupported() else {
            call.resolve(["supported": false])
            return
        }
        let s = WCSession.default
        call.resolve(["supported": true, "activated": s.activationState == .activated, "paired": s.isPaired,
                      "installed": s.isWatchAppInstalled, "reachable": s.isReachable])
    }

    private func deliver(_ msg: [String: Any], on s: WCSession) -> [String: Any] {
        guard s.isPaired, s.isWatchAppInstalled else {
            return ["sent": false, "reason": s.isPaired ? "watch app not installed" : "no paired watch"]
        }
        do { try s.updateApplicationContext(msg) } catch { CAPLog.print("WatchBridge: context error \(error)") }
        if s.isReachable {
            s.sendMessage(msg, replyHandler: nil, errorHandler: { err in CAPLog.print("WatchBridge: send error \(err)") })
        }
        return ["sent": true, "reachable": s.isReachable]
    }

    public func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        if activationState == .activated, let p = pending {
            pending = nil
            _ = deliver(p, on: session)
        }
    }

    public func sessionDidBecomeInactive(_ session: WCSession) {}

    public func sessionDidDeactivate(_ session: WCSession) {
        session.activate()   // the user switched watches
    }
}
