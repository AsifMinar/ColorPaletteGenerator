# Color Palette Generator

A comprehensive, professional-grade color palette generation tool for designers and developers. Create, analyze, and export beautiful color schemes with advanced features like semantic role assignment, accessibility testing, and live website previews.

## Features

### Core Generation
- **Smart Generation**: Create harmonies using Analogous, Monochromatic, Triadic, Complementary, and Split-Complementary algorithms.
- **Image Extraction**: Extract dominant colors from uploaded images using Quantization.
- **Mood-Based Generation**: Generate palettes based on keywords (e.g., "ocean", "sunset", "cyberpunk").

### Analysis & Accessibility
- **WCAG Contrast Checking**: Ensure your text is readable against backgrounds.
- **Color Blindness Simulator**: View your palette through Protanopia, Deuteranopia, and Tritanopia simulations.
- **Harmony Scoring**: Get a metric score (0-100) for how well your colors work together.

### Design Tools
- **Live Website Preview**: Visualize your palette applied to a real-world landing page mockup.
- **Semantic Roles**: Auto-assign colors to UI roles (Primary, Secondary, Surface, Text, Error).
- **Interactive Color Wheel**: Drag and drop controls to fine-tune Hue and Saturation.
- **Gradient Generator**: Create linear and radial gradients with CSS output.
- **Pattern Generator**: Generate SVG patterns (dots, stripes, grid) using your colors.

### Export & Integration
- **Multiple Formats**: Export as CSS Variables, Tailwind Config, SCSS, JSON, SVG, PNG, and Adobe ASE.
- **Design Tokens**: Generate W3C-standard design tokens.
- **CSS-in-JS**: Copy ready-to-use JavaScript objects.

## Technology Stack

- **Framework**: React 19 (TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + Custom CSS Variables
- **Color Logic**: Chroma.js
- **Icons**: Lucide React
- **Performance**: Code splitting via React.lazy and Suspense

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/AsifMinar/ColorPaletteGenerator.git
   ```

2. Navigate to the project directory:
   ```bash
   cd ColorPaletteGenerator
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Building for Production

To create a production build:

```bash
npm run build
```

The output will be in the `dist` directory, ready for deployment.

## License

This project is licensed under the MIT License.
