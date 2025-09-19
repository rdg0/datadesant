# CDEK Text Analysis Platform - Design Guidelines

## Design Approach
**Selected Approach:** Reference-Based (CDEK Corporate Identity)
- Draw inspiration from CDEK's established visual language
- Adapt their logistics-focused design for data analytics
- Maintain professional, trustworthy appearance for business users

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Brand Blue: 240 85% 56% (CDEK primary #3C58E8)
- Light Background: 240 100% 98% (#F5F7FF)

**Supporting Colors:**
- Text Primary: 220 13% 18% (dark gray)
- Text Secondary: 220 9% 46% (medium gray)
- Success: 142 76% 36% (positive sentiment)
- Warning: 38 92% 50% (neutral sentiment)
- Error: 0 84% 60% (negative sentiment)

**Dark Mode:**
- Background: 220 13% 9%
- Surface: 220 13% 12%
- Text Primary: 0 0% 98%

### B. Typography
**Font Stack:** Inter (Google Fonts)
- Headlines: 600 weight, 24-32px
- Body: 400 weight, 14-16px
- Labels: 500 weight, 12-14px
- Data/Numbers: 500 weight (tabular-nums)

### C. Layout System
**Spacing Units:** Tailwind units 2, 4, 6, 8, 12
- Card padding: p-6
- Section spacing: mb-8
- Component gaps: gap-4
- Button padding: px-4 py-2

### D. Component Library

**Navigation:**
- Top navigation bar with CDEK logo
- Breadcrumb navigation for deep sections
- Sidebar for dashboard filters

**Data Display:**
- Clean card containers with subtle shadows
- Chart.js visualizations with CDEK color scheme
- Data tables with alternating row colors
- Statistics cards with large numbers and trend indicators

**Forms & Input:**
- Drag-and-drop upload zone with dashed border
- Text area for manual review input
- Filter dropdowns and date pickers
- Search functionality with clear visual feedback

**Feedback Elements:**
- Toast notifications for upload status
- Loading states with CDEK-branded spinners
- Progress indicators for analysis processing
- Empty states with helpful illustrations

## Visual Treatments

### Dashboard Layout
- 12-column grid system
- Key metrics in top row (4 cards)
- Main content area with chart visualizations
- Right sidebar for filters and controls
- Consistent card-based sections with 6px rounded corners

### Data Visualization
- Bar charts for topic frequency (CDEK blue gradients)
- Pie charts for sentiment distribution (success/warning/error colors)
- Timeline charts for trend analysis
- Word clouds for common complaint terms

### Interaction Patterns
- Hover states with subtle elevation increases
- Click feedback with brief color transitions
- Filter selections with active state indicators
- Expandable sections for detailed analysis

## Content Strategy
- Clear section headers with supporting descriptions
- Contextual help tooltips for complex features
- Progressive disclosure of detailed analytics
- Prominent call-to-action for new analysis uploads

This design maintains CDEK's professional brand identity while creating an intuitive analytics platform that transforms complex text analysis into actionable business insights.