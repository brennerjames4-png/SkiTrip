import SwiftUI
import WidgetKit
import ActivityKit

// SkiTripLive: the widget extension that draws the directions Live Activity (Shared/NavActivity.swift). The app starts it
// when turn-by-turn directions start and updates it on every manoeuvre, so the next turn sits on the Lock Screen and in
// the Dynamic Island, and (watchOS 11+) in the Apple Watch Smart Stack, which brings it forward with a tap on each cue.

@main
struct SkiTripLiveBundle: WidgetBundle {
    var body: some Widget {
        NavLiveActivity()
    }
}

struct NavLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: NavActivityAttributes.self) { ctx in
            // Lock Screen / banner / Apple Watch Smart Stack
            HStack(spacing: 14) {
                NavArrow(icon: ctx.state.icon)
                    .font(.system(size: 40, weight: .bold))
                    .frame(width: 52)
                VStack(alignment: .leading, spacing: 2) {
                    let d = NavGlyph.distance(ctx.state.distance, icon: ctx.state.icon)
                    if !d.isEmpty {
                        Text(d).font(.system(size: 26, weight: .bold, design: .rounded)).monospacedDigit()
                    }
                    Text(ctx.state.text).font(.headline).lineLimit(2).minimumScaleFactor(0.8)
                    if !ctx.attributes.destination.isEmpty {
                        Text("To \(ctx.attributes.destination)").font(.caption).foregroundStyle(.secondary).lineLimit(1)
                    }
                }
                Spacer(minLength: 0)
            }
            .padding(14)
            .activityBackgroundTint(Color.black.opacity(0.75))
            .activitySystemActionForegroundColor(.white)
            .foregroundStyle(.white)
        } dynamicIsland: { ctx in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    NavArrow(icon: ctx.state.icon).font(.system(size: 34, weight: .bold)).padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(NavGlyph.distance(ctx.state.distance, icon: ctx.state.icon))
                        .font(.system(size: 22, weight: .bold, design: .rounded)).monospacedDigit()
                }
                DynamicIslandExpandedRegion(.bottom) {
                    Text(ctx.state.text).font(.headline).lineLimit(2)
                }
            } compactLeading: {
                NavArrow(icon: ctx.state.icon)
            } compactTrailing: {
                Text(NavGlyph.distance(ctx.state.distance, icon: ctx.state.icon)).monospacedDigit()
            } minimal: {
                NavArrow(icon: ctx.state.icon)
            }
        }
        .supplementalActivityFamiliesIfAvailable()
    }
}

extension WidgetConfiguration {
    // watchOS Smart Stack uses the small family; available from iOS 18.
    func supplementalActivityFamiliesIfAvailable() -> some WidgetConfiguration {
        if #available(iOS 18.0, *) { return self.supplementalActivityFamilies([.small, .medium]) }
        return self
    }
}
