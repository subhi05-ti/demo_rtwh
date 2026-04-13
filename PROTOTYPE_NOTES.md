Prototype Notes — RTRWH & AR Assessment

Project goal

Design and develop an application for on-spot assessment of rooftop rainwater harvesting (RTRWH) and artificial recharge (AR) potential and sizing. The prototype focuses on the user journey: location input, rooftop analysis, household water profile, system recommendations, and an implementation plan.

Alignment with guidelines

The prototype includes the following features that align with the project vision and expected outcomes (non-functional/demo versions):

- Feasibility check UI and workflow: The multi-step flow collects location, rooftop imagery/analysis, household profile, and produces recommended systems.
- Suggested types of RTRWH/AR: `SystemRecommendations` presents sample system types and rationale.
- Local rainfall: The UI describes using local rainfall; in a full implementation the app would query a rainfall API or historical GIS datasets.
- Runoff generation and sizing: Rooftop analysis components simulate area detection; sizing guidance is presented in recommendations.
- Implementation guidance: The tutorial and recommendation screens describe next steps and example implementation details.
- Cost indicators: Pricing and savings in the prototype are placeholders (anonymized as `XXXX`) for presentation; cost-benefit outputs are described but not tied to live pricing sources.

Missing / recommended additions (for guideline completeness)

These are non-functional (copy/UI/data) items you asked to include in the prototype for the Hackathon presentation. They are intentionally UI-only and do not add backend complexity.

1. Principal aquifer & groundwater depth
   - Add an informational panel showing a mock "Principal aquifer" and estimated depth-to-groundwater based on location. Use placeholder values and a note: "Example values based on regional data; replace with actual well records or CGWB API in production.".

2. Runoff generation capacity calculation (UI)
   - Add a short section that shows: Roof area (sq ft), Local annual rainfall (mm), Runoff coefficient (default 0.8), Estimated harvestable volume = area * rainfall * coefficient (converted to liters). Show results as example numbers.

3. Recommended recharge structure dimensions
   - Provide example dimension tables for recharge pits, trenches, and shafts based on harvestable volume buckets (e.g., <5kL, 5-20kL, >20kL).

4. Multi-language note
   - Add a brief note that prototype supports localization and recommend adding translations for Hindi and other regional languages.

5. Data sources & disclaimers
   - Add a footer note in the UI and README mentioning that calculations are demonstrative and should be validated by local authorities; cite CGWB and local groundwater offices.

Where I added content

- `src/components/workflow/LandingPage.jsx` — added Vision, Expected Outcomes, and Impact copy for the presentation.
- `README.md` — added prototype purpose and alignment section.

Suggested small UI edits (I can add these now)

- Add a mock "Groundwater & Aquifer" panel in the `Roof Analysis` results (`RooftopUploadAuto.jsx`) showing principal aquifer name and depth-to-water with placeholder values.
- Add a small "Runoff & Harvestable Volume" card in the rooftop analysis results that computes and displays example harvestable liters using simulated rainfall.
- Show a short table of recommended recharge structure sizes under `SystemRecommendations.jsx` or as part of the implementation plan.

If you want, I will implement the UI-only mock panels (items 1–3 above) now. They will be purely presentational and use simulated values.
