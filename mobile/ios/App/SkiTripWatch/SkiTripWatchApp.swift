import SwiftUI
import WatchConnectivity
import WatchKit

// SkiTrip on Apple Watch: a minimal companion that shows the next turn-by-turn manoeuvre while directions are on in
// the iPhone app, and taps the wrist when the phone speaks a cue. All the routing happens on the phone; the watch only
// renders the latest message from WatchBridge (mobile/ios/App/App/NavPlugins.swift). Message format (nav.js):
//   {type:'nav', active:true, icon:'fork-left', text:'Fork left onto 12 Spinale', distance_m:30, cue:'ahead', seq:7}
//   {type:'nav', active:false, seq:8}      (plus sid: random per iPhone app launch)

@main
struct SkiTripWatchApp: App {
    @StateObject private var model = NavModel()
    var body: some Scene {
        WindowGroup {
            NavView().environmentObject(model)
        }
    }
}

final class NavModel: NSObject, ObservableObject, WCSessionDelegate {
    @Published var active = false
    @Published var icon = "straight"
    @Published var text = ""
    @Published var distance = -1
    private var lastSeq = -1
    private var lastSid = -1

    override init() {
        super.init()
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
    }

    // Apply one message from the phone. Older messages (lower seq) are ignored, so a late application context can't
    // overwrite a newer live message. A non-empty cue taps the wrist, once per message.
    func apply(_ m: [String: Any]) {
        guard (m["type"] as? String) == "nav" else { return }
        let seq = (m["seq"] as? NSNumber)?.intValue ?? 0
        let sid = (m["sid"] as? NSNumber)?.intValue ?? 0
        if sid == lastSid && seq <= lastSeq { return }   // stale (sid changes when the iPhone app restarts)
        lastSid = sid
        lastSeq = seq
        active = (m["active"] as? Bool) ?? false
        guard active else { text = ""; distance = -1; return }
        icon = m["icon"] as? String ?? "straight"
        text = m["text"] as? String ?? ""
        distance = (m["distance_m"] as? NSNumber)?.intValue ?? -1
        if let cue = m["cue"] as? String, !cue.isEmpty {
            let haptic: WKHapticType
            switch cue {
            case "now": haptic = .directionUp
            case "arrive": haptic = .success
            case "off": haptic = .failure
            default: haptic = .notification
            }
            WKInterfaceDevice.current().play(haptic)
        }
    }

    private func onMain(_ m: [String: Any]) {
        DispatchQueue.main.async { self.apply(m) }
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        // Pick up the current state if directions were already on when the watch app opened (no tap for an old cue).
        var ctx = session.receivedApplicationContext
        if !ctx.isEmpty { ctx["cue"] = ""; onMain(ctx) }
    }

    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        onMain(applicationContext)
    }

    func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        onMain(message)
    }
}

struct NavView: View {
    @EnvironmentObject var model: NavModel

    var body: some View {
        if model.active {
            VStack(spacing: 4) {
                arrow
                    .font(.system(size: 62, weight: .bold))
                    .foregroundStyle(model.icon == "off-route" ? Color.orange : Color.yellow)
                    .frame(height: 74)
                if !distanceText.isEmpty {
                    Text(distanceText)
                        .font(.system(size: 30, weight: .semibold, design: .rounded))
                        .monospacedDigit()
                }
                Text(model.text)
                    .font(.headline)
                    .multilineTextAlignment(.center)
                    .lineLimit(3)
                    .minimumScaleFactor(0.7)
            }
            .padding(.horizontal, 4)
        } else {
            VStack(spacing: 6) {
                Image(systemName: "figure.skiing.downhill").font(.system(size: 40))
                Text("SkiTrip").font(.headline)
                Text("Start directions on your iPhone to see turns here.")
                    .font(.footnote)
                    .multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
            }
        }
    }

    private var distanceText: String {
        let d = model.distance
        if d < 0 || model.icon == "arrive" { return "" }
        if d >= 1000 { return String(format: "%.1f km", Double(d) / 1000) }
        return "\(d / 10 * 10) m"
    }

    // Straight / keep / fork are one arrow at increasing angles; turns, lifts and the rest have their own symbols.
    @ViewBuilder private var arrow: some View {
        switch model.icon {
        case "straight": Image(systemName: "arrow.up")
        case "keep-left": Image(systemName: "arrow.up").rotationEffect(.degrees(-25))
        case "keep-right": Image(systemName: "arrow.up").rotationEffect(.degrees(25))
        case "fork-left": Image(systemName: "arrow.up").rotationEffect(.degrees(-45))
        case "fork-right": Image(systemName: "arrow.up").rotationEffect(.degrees(45))
        case "turn-left": Image(systemName: "arrow.turn.up.left")
        case "turn-right": Image(systemName: "arrow.turn.up.right")
        case "lift": Image(systemName: "cablecar.fill")
        case "lift-off": Image(systemName: "figure.skiing.downhill")
        case "walk": Image(systemName: "figure.walk")
        case "bus": Image(systemName: "bus.fill")
        case "stop": Image(systemName: "mappin.circle.fill")
        case "arrive": Image(systemName: "flag.checkered")
        case "off-route": Image(systemName: "exclamationmark.triangle.fill")
        default: Image(systemName: "arrow.up")
        }
    }
}
