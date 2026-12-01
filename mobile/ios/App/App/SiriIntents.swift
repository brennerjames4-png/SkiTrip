import AppIntents
import Foundation

// Siri and Shortcuts for directions. App Shortcuts need no setup: once the app is installed, Siri knows the phrases
// below ("Hey Siri, next direction in SkiTrip"). They run inside the app (which is already running while it guides you,
// thanks to background location), read the latest manoeuvre from NavState and send commands to nav.js through NavLive.

@available(iOS 16.0, *)
private func sendCommand(_ cmd: String) {
    NotificationCenter.default.post(name: NavState.command, object: nil, userInfo: ["cmd": cmd])
}
@available(iOS 16.0, *)
private let notGuiding: IntentDialog = "SkiTrip isn't giving directions right now. Start them on the map first."

@available(iOS 16.0, *)
struct NextDirectionIntent: AppIntent {
    static var title: LocalizedStringResource = "Next direction"
    static var description = IntentDescription("Says the next turn while SkiTrip is giving directions.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let s = NavState.shared
        guard s.active else { return .result(dialog: notGuiding) }
        let m = s.last, text = m["text"] as? String ?? "", icon = m["icon"] as? String ?? ""
        let d = NavGlyph.distance(m["distance_m"] as? Int ?? -1, icon: icon)
        return .result(dialog: IntentDialog(stringLiteral: d.isEmpty ? text : "In \(d), \(text)"))
    }
}

@available(iOS 16.0, *)
struct StopDirectionsIntent: AppIntent {
    static var title: LocalizedStringResource = "Stop directions"
    static var description = IntentDescription("Stops turn-by-turn directions in SkiTrip.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard NavState.shared.active else { return .result(dialog: notGuiding) }
        sendCommand("stop")
        return .result(dialog: "Directions stopped.")
    }
}

@available(iOS 16.0, *)
struct RepeatDirectionIntent: AppIntent {
    static var title: LocalizedStringResource = "Repeat direction"
    static var description = IntentDescription("SkiTrip says the next turn again through your headphones or speaker.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard NavState.shared.active else { return .result(dialog: notGuiding) }
        sendCommand("repeat")
        return .result(dialog: "OK.")
    }
}

@available(iOS 16.0, *)
struct VoiceOffIntent: AppIntent {
    static var title: LocalizedStringResource = "Mute directions"
    func perform() async throws -> some IntentResult & ProvidesDialog { sendCommand("voice-off"); return .result(dialog: "Voice directions off.") }
}
@available(iOS 16.0, *)
struct VoiceOnIntent: AppIntent {
    static var title: LocalizedStringResource = "Unmute directions"
    func perform() async throws -> some IntentResult & ProvidesDialog { sendCommand("voice-on"); return .result(dialog: "Voice directions on.") }
}

@available(iOS 16.0, *)
struct SkiTripShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: NextDirectionIntent(), phrases: [
            "Next direction in \(.applicationName)",
            "What's my next turn in \(.applicationName)",
            "Where do I go in \(.applicationName)"
        ], shortTitle: "Next direction", systemImageName: "arrow.turn.up.right")
        AppShortcut(intent: RepeatDirectionIntent(), phrases: [
            "Repeat the direction in \(.applicationName)",
            "Say that again in \(.applicationName)"
        ], shortTitle: "Repeat direction", systemImageName: "speaker.wave.2")
        AppShortcut(intent: StopDirectionsIntent(), phrases: [
            "Stop directions in \(.applicationName)",
            "Stop \(.applicationName) directions"
        ], shortTitle: "Stop directions", systemImageName: "xmark.circle")
        AppShortcut(intent: VoiceOffIntent(), phrases: [
            "Mute \(.applicationName)",
            "Turn off \(.applicationName) voice"
        ], shortTitle: "Mute directions", systemImageName: "speaker.slash")
        AppShortcut(intent: VoiceOnIntent(), phrases: [
            "Unmute \(.applicationName)",
            "Turn on \(.applicationName) voice"
        ], shortTitle: "Unmute directions", systemImageName: "speaker.wave.2")
    }
}
