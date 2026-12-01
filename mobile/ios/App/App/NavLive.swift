import Foundation
import Capacitor
#if canImport(ActivityKit)
import ActivityKit
#endif

// NavLive: the directions Live Activity and the bridge for Siri (SiriIntents.swift). nav.js sends it the same messages
// it sends the Apple Watch:
//   {type:'nav', active:true, icon:'fork-left', text:'Fork left onto 12 Spinale', distance_m:30, cue:'ahead', dest:'Chalet Spinale'}
//   {type:'nav', active:false}
// While directions are on, one Live Activity shows the next manoeuvre on the Lock Screen, in the Dynamic Island and in
// the Apple Watch Smart Stack (watchOS 11+). A message with a cue ('ahead', 'now', 'arrive', 'off') updates it with an
// alert, so the screen lights up / the watch taps and brings it forward: the "pop-up" for each turn.
// It also remembers the latest message (NavState) so Siri can answer "what's my next direction?", and passes Siri
// commands ("stop directions", "voice off") to nav.js as a 'command' event.

final class NavState {
    static let shared = NavState()
    private let key = "skitrip.nav.last"
    var last: [String: Any] {
        get { UserDefaults.standard.dictionary(forKey: key) ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey: key) }
    }
    // Directions count as on only while nav.js keeps sending: a message older than 3 minutes means the app stopped.
    var active: Bool {
        let m = last
        guard (m["active"] as? Bool) == true, let t = m["at"] as? Double else { return false }
        return Date().timeIntervalSince1970 - t < 180
    }
    static let command = Notification.Name("SkiTripNavCommand")
}

@objc(NavLivePlugin)
public class NavLivePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NavLivePlugin"
    public let jsName = "NavLive"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise)
    ]
    private var observer: NSObjectProtocol?

    override public func load() {
        // Siri commands arrive here (the intents run in the app's process) and go on to nav.js.
        observer = NotificationCenter.default.addObserver(forName: NavState.command, object: nil, queue: .main) { [weak self] n in
            self?.notifyListeners("command", data: ["cmd": n.userInfo?["cmd"] as? String ?? ""], retainUntilConsumed: true)
        }
        // A Live Activity left over from a previous run (app killed while guiding) is ended straight away.
        if #available(iOS 16.2, *) { Task { await Self.endAll() } }
    }

    @objc func update(_ call: CAPPluginCall) {
        var m: [String: Any] = [:]
        for k in ["icon", "text", "cue", "dest"] { if let v = call.getString(k) { m[k] = v } }
        m["active"] = call.getBool("active") ?? false
        m["distance_m"] = call.getInt("distance_m") ?? -1
        m["at"] = Date().timeIntervalSince1970
        NavState.shared.last = m
        if #available(iOS 16.2, *) {
            let active = m["active"] as! Bool
            Task {
                if active { await Self.show(m) } else { await Self.endAll() }
                call.resolve(["live": Self.enabled])
            }
        } else {
            call.resolve(["live": false])
        }
    }

    @objc func status(_ call: CAPPluginCall) {
        call.resolve(["live": Self.enabled, "active": NavState.shared.active])
    }

    static var enabled: Bool {
        if #available(iOS 16.2, *) { return ActivityAuthorizationInfo().areActivitiesEnabled }
        return false
    }

    @available(iOS 16.2, *)
    private static func show(_ m: [String: Any]) async {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let state = NavActivityAttributes.ContentState(icon: m["icon"] as? String ?? "straight", text: m["text"] as? String ?? "",
                                                       distance: m["distance_m"] as? Int ?? -1)
        // Shown as out of date if no update comes for 2 minutes (lost GPS, app stopped).
        let content = ActivityContent(state: state, staleDate: Date().addingTimeInterval(120))
        let cue = m["cue"] as? String ?? ""
        if let a = Activity<NavActivityAttributes>.activities.first {
            if cue.isEmpty {
                await a.update(content)
            } else {
                let alert = AlertConfiguration(title: LocalizedStringResource(stringLiteral: state.text),
                                               body: LocalizedStringResource(stringLiteral: NavGlyph.distance(state.distance, icon: state.icon)),
                                               sound: .default)
                await a.update(content, alertConfiguration: alert)
            }
        } else {
            do { _ = try Activity.request(attributes: NavActivityAttributes(destination: m["dest"] as? String ?? ""), content: content, pushType: nil) }
            catch { CAPLog.print("NavLive: can't start the Live Activity: \(error)") }
        }
    }

    @available(iOS 16.2, *)
    private static func endAll() async {
        for a in Activity<NavActivityAttributes>.activities { await a.end(nil, dismissalPolicy: .immediate) }
    }
}
