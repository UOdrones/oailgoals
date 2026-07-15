export type CanvasBlock = {
  id:
    | "partners"
    | "activities"
    | "resources"
    | "value"
    | "relationships"
    | "channels"
    | "segments"
    | "costs"
    | "revenue";
  title: string;
  items: string[];
};

export const CANVAS_BLOCKS: CanvasBlock[] = [
  {
    id: "partners",
    title: "Key Partners",
    items: [
      "Operators and service companies serving as early customers and design partners",
      "Camera, sensor, networking, and edge-hardware providers",
      "Drone operators, imagery providers, GIS platforms, and mapping partners",
      "Cloud, AI-model, data, and cybersecurity vendors",
      "Systems integrators and field-technology implementation partners",
      "HSE, compliance, insurance, and industry-association partners",
    ],
  },
  {
    id: "activities",
    title: "Key Activities",
    items: [
      "Develop and maintain AI, computer-vision, conversational, geospatial, and orchestration capabilities",
      "Validate models and workflows in real oilfield conditions",
      "Deploy and integrate software, cameras, edge devices, maps, and customer data",
      "Maintain cybersecurity, reliability, auditability, and regulatory readiness",
      "Deliver onboarding, training, support, and measurable proof of value",
      "Build enterprise sales, partnerships, and product-led expansion paths",
    ],
  },
  {
    id: "resources",
    title: "Key Resources",
    items: [
      "Proprietary models, workflows, software, and field-operating data",
      "Oil and gas domain expertise and customer trust",
      "AI, engineering, geospatial, drone, and edge-computing talent",
      "Cloud and edge infrastructure",
      "Camera, mapping, weather, location, and operational-data integrations",
      "Product brands, intellectual property, design partners, and basin relationships",
    ],
  },
  {
    id: "value",
    title: "Value Proposition",
    items: [
      "OAIL gives operators and service companies one field-native intelligence platform connecting the field, office, and edge. It reduces downtime, planning delays, safety risk, paperwork, and coordination drag.",
      "Edge Operator: camera-agnostic, edge-ready monitoring that detects leaks and operational anomalies and sends real-time alerts",
      "Operra: rapid surface and frac-site planning using drone imagery, satellite imagery, and site maps, turning hours of layout work into minutes",
      "FieldSafe: conversational, voice-first safety intelligence that identifies hazards, verifies controls, and creates usable safety documentation",
      "Portfolio outcomes: faster decisions, fewer handoff failures, reduced nonproductive time and rework, stronger compliance evidence, and scalable intelligence across locations",
    ],
  },
  {
    id: "relationships",
    title: "Customer Relationships",
    items: [
      "High-touch, consultative enterprise sales",
      "Paid pilots and proof-of-value deployments tied to measurable operational outcomes",
      "Product onboarding, workflow configuration, integrations, and field training",
      "Ongoing technical support and customer-success reviews",
      "Land through one urgent use case, then expand across products, locations, and operating teams",
      "Strategic co-development with selected design partners",
    ],
  },
  {
    id: "channels",
    title: "Channels",
    items: [
      "Direct founder-led and enterprise sales",
      "Field demonstrations and site-specific pilots",
      "Industry conferences, basin networks, trade groups, and operator associations",
      "Referrals through oilfield service companies and trusted field partners",
      "Hardware, drone, engineering, and systems-integration partners",
      "Product websites, case studies, technical content, and targeted digital outreach",
    ],
  },
  {
    id: "segments",
    title: "Customer Segments",
    items: [
      "Independent, mid-sized, and enterprise oil and gas operators",
      "Operations leaders, production teams, HSE teams, completions and site-planning teams, and field supervisors",
      "Oilfield service companies, contractors, and midstream operators",
      "Initial geographic focus: North American onshore operations, beginning with the Williston Basin",
      "Future adjacency: industrial operators with remote assets, safety-intensive workflows, or complex field planning",
    ],
  },
  {
    id: "costs",
    title: "Cost Structure",
    items: [
      "Software, AI, geospatial, computer-vision, and edge-engineering personnel",
      "Product development, field testing, model improvement, and quality assurance",
      "Cloud hosting, data storage, model inference, connectivity, and third-party APIs",
      "Cameras, edge devices, installation, maintenance, and deployment logistics",
      "Drone operations, imagery, mapping, weather, and geospatial data",
      "Cybersecurity, insurance, legal, compliance, and intellectual-property protection",
      "Enterprise sales, marketing, industry events, partnerships, and travel",
      "Customer onboarding, training, technical support, and customer success",
    ],
  },
  {
    id: "revenue",
    title: "Revenue Streams",
    items: [
      "Recurring SaaS subscriptions priced by product, site, asset, user, or operating scale",
      "Enterprise platform agreements bundling Edge Operator, Operra, and FieldSafe",
      "Edge Operator deployment fees for hardware configuration, installation, and commissioning",
      "Paid pilots and proof-of-value engagements, with pilot fees optionally credited toward longer-term contracts",
      "Implementation, workflow configuration, data integration, and migration fees",
      "Premium support, training, analytics, and service-level agreements",
      "Drone capture, mapping, and specialized field-data services that accelerate product adoption",
      "Expansion revenue from additional sites, basins, workflows, products, and contractors",
    ],
  },
];
