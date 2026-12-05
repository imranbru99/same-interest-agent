import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Keyboard access, contrast, and the daylight or green-board theme on Same Interest.",
};

export default function AccessibilityPage() {
  return (
    <div className="wrap prose">
      <p className="kicker">Accessibility</p>
      <h1>Read the ticket without hunting.</h1>
      <p>Pages use one main landmark, visible focus, and labels on every field. The interest word is set in large type on the mustard ticket.</p>
      <p>The theme toggle switches between a daylight board and a dark green board. Mustard tickets keep dark type in both themes so the word stays readable. The choice is stored in this browser.</p>
      <p>Motion is limited to smooth scrolling, and that scrolling is turned off when the browser asks for reduced motion.</p>
    </div>
  );
}
