import Foundation
import CoreMotion
import Capacitor

// MARK: - MotionWake: the phone's motion chip tells ski-day recording the moment you start moving again
//
// While a ski day is recording and you have stopped (lunch, a long break), strava.js drops to rough ~100 m fixes from
// Wi-Fi and phone masts so the GPS chip can rest. Rough fixes are slow to show that you've set off again: up a mountain
// they can be hundreds of metres out. CMMotionActivityManager runs on the phone's low-power motion coprocessor (the part
// that counts steps) and says within seconds whether you're still, walking, or moving some other way, at almost no
// battery cost. strava.js listens only while the recording is in its "still" state, and switches precise GPS back on as
// soon as this reports real movement.
//
// JS: window.Capacitor.Plugins.MotionWake
//   prepare() -> {status}   asks for Motion & Fitness permission if it hasn't been asked yet (call in the foreground)
//   start()   -> {status}   starts "activity" events: {stationary, walking, running, cycling, automotive, unknown,
//                           confidence (0 low, 1 medium, 2 high), t (ms)}
//   stop()                  stops them
// status: "granted", "prompt", "denied", "restricted" or "unavailable".
// Needs NSMotionUsageDescription in Info.plist. Registered in MainViewController.capacitorDidLoad().
@objc(MotionWakePlugin)
public class MotionWakePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MotionWakePlugin"
    public let jsName = "MotionWake"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "prepare", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]

    // The plugin lives as long as the app, so the closures below hold it strongly.
    private let manager = CMMotionActivityManager()
    private var running = false

    private func status() -> String {
        guard CMMotionActivityManager.isActivityAvailable() else { return "unavailable" }
        switch CMMotionActivityManager.authorizationStatus() {
        case .authorized: return "granted"
        case .denied: return "denied"
        case .restricted: return "restricted"
        case .notDetermined: return "prompt"
        @unknown default: return "prompt"
        }
    }

    // The first query of the last minute's activity is what makes iOS show the Motion & Fitness prompt.
    @objc func prepare(_ call: CAPPluginCall) {
        let s = status()
        guard s == "prompt" else {
            call.resolve(["status": s])
            return
        }
        let now = Date()
        DispatchQueue.main.async {
            self.manager.queryActivityStarting(from: now.addingTimeInterval(-60), to: now, to: OperationQueue.main) { _, _ in
                call.resolve(["status": self.status()])
            }
        }
    }

    @objc func start(_ call: CAPPluginCall) {
        let s = status()
        guard s == "granted" || s == "prompt" else {
            call.resolve(["status": s])
            return
        }
        DispatchQueue.main.async {
            if !self.running {
                self.running = true
                self.manager.startActivityUpdates(to: OperationQueue.main) { a in
                    guard let a = a else { return }
                    self.notifyListeners("activity", data: [
                        "stationary": a.stationary,
                        "walking": a.walking,
                        "running": a.running,
                        "cycling": a.cycling,
                        "automotive": a.automotive,
                        "unknown": a.unknown,
                        "confidence": a.confidence.rawValue,
                        "t": a.startDate.timeIntervalSince1970 * 1000
                    ])
                }
            }
            call.resolve(["status": s])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.running {
                self.manager.stopActivityUpdates()
                self.running = false
            }
            call.resolve()
        }
    }
}
