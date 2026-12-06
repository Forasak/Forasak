# Figma Capability Verification & Free Import Guide

## 1. Capability Verification Result
- **Checked Integrations**: Antigravity MCP servers (`<mcp_servers>`).
- **Result**: **No Figma MCP server or write-capable Figma integration is available** in this environment (only Canva MCP is configured).
- **Compliance**: Per project rules, no Figma URL is fabricated and no Figma file is claimed to exist.

## 2. Delivered Fallback Artifacts
1. **Design Tokens**: [design/tokens/tokens.json](../../design/tokens/tokens.json) (W3C Design Tokens format with brand colors, typography, spacing, radii, and motion durations).
2. **Design & Motion Specification**: [docs/design/DESIGN_SPECIFICATION.md](DESIGN_SPECIFICATION.md) (15-page Figma structure blueprint, responsive rules at `360/768/1024/1440px`, WCAG 2.2 AA contrast pairings, and GSAP specs).
3. **Interactive HTML/CSS/GSAP Prototype**: [design/prototypes/index.html](../../design/prototypes/index.html) (Standalone clickable prototype supporting Arabic RTL / English LTR, Public + Admin views, Content filtering, Mailing popup, Feedback widget, and GSAP motion).
4. **Vector Motif Asset**: [design/assets/forasak-bridge-motif.svg](../../design/assets/forasak-bridge-motif.svg).

## 3. Free Method to Transfer into Figma
1. Open Figma (Free Starter plan) and create a new Design file with the 15 pages listed in `DESIGN_SPECIFICATION.md`.
2. **Import Tokens**: Install the free **Tokens Studio for Figma** plugin and import `design/tokens/tokens.json` to populate color, spacing, and typography variables.
3. **Import Screens**: Serve `design/prototypes/index.html` locally (e.g., `npx serve design/prototypes`) and use a free HTML-to-Figma importer plugin (such as **html.to.design**) at widths `1440`, `1024`, `768`, and `360` in both Arabic RTL and English LTR states.
4. **Manual Figma Work Remaining**:
   - Organizing imported frames into the 15 Figma pages and naming layers.
   - Wiring Figma-native Prototype connections and Auto Layout constraints.
   - Placing the official private Forasak logo files (`هوية فرصك (1).pdf` / vector exports) on the Brand Foundations & Header components.
