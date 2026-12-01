import Foundation
import SwiftUI
#if canImport(ActivityKit)
import ActivityKit
#endif

// Shared by the app (which starts, updates and ends the Live Activity in NavLive.swift) and the SkiTripLive widget
// extension (which draws it on the Lock Screen, in the Dynamic Island and, on watchOS 11+, in the Apple Watch Smart Stack).
// One Live Activity runs while turn-by-turn directions are on; it shows the next manoeuvre from nav.js:
//   icon ('fork-left', 'lift', 'off-route'…), text ('Fork left onto 12 Spinale'), distance in metres (-1 = none).

#if canImport(ActivityKit)
@available(iOS 16.1, *)
public struct NavActivityAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        public var icon: String
        public var text: String
        public var distance: Int
        public init(icon: String, text: String, distance: Int) { self.icon = icon; self.text = text; self.distance = distance }
    }
    public var destination: String
    public init(destination: String) { self.destination = destination }
}
#endif

// The same arrows as the Apple Watch app (SkiTripWatch/SkiTripWatchApp.swift): straight / keep / fork are one arrow at
// increasing angles; turns, lifts and the rest have their own SF Symbols.
public enum NavGlyph {
    public static func symbol(_ icon: String) -> (name: String, angle: Double) {
        switch icon {
        case "straight": return ("arrow.up", 0)
        case "keep-left": return ("arrow.up", -25)
        case "keep-right": return ("arrow.up", 25)
        case "fork-left": return ("arrow.up", -45)
        case "fork-right": return ("arrow.up", 45)
        case "turn-left": return ("arrow.turn.up.left", 0)
        case "turn-right": return ("arrow.turn.up.right", 0)
        case "lift": return ("cablecar.fill", 0)
        case "lift-off": return ("figure.skiing.downhill", 0)
        case "walk": return ("figure.walk", 0)
        case "bus": return ("bus.fill", 0)
        case "stop": return ("mappin.circle.fill", 0)
        case "arrive": return ("flag.checkered", 0)
        case "off-route": return ("exclamationmark.triangle.fill", 0)
        default: return ("arrow.up", 0)
        }
    }
    public static func distance(_ d: Int, icon: String) -> String {
        if d < 0 || icon == "arrive" || icon == "off-route" { return "" }
        if d >= 1000 { return String(format: "%.1f km", Double(d) / 1000) }
        return "\(d / 10 * 10) m"
    }
}

public struct NavArrow: View {
    let icon: String
    public init(icon: String) { self.icon = icon }
    public var body: some View {
        let g = NavGlyph.symbol(icon)
        Image(systemName: g.name)
            .rotationEffect(.degrees(g.angle))
            .foregroundStyle(icon == "off-route" ? Color.orange : Color.yellow)
    }
}
