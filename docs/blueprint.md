# **App Name**: SiteGuard AI

## Core Features:

- Worker Registration with Facial Encoding: Register workers by capturing face images via webcam and generating facial encodings, then storing this data along with worker details in Firestore.
- AI-Powered Attendance Tracking: Utilize facial recognition on webcam input to automatically mark worker attendance, preventing duplicate entries and saving records in Firestore.
- Real-time PPE Detection: Continuously analyze webcam feeds to detect the presence of safety helmets and jackets, flagging violations on a dashboard.
- Unsafe Zone Monitoring: Define restricted areas within the webcam view and trigger alerts when workers enter these zones, logging the events in Firestore.
- Automated Alert System: Send real-time alerts on the dashboard and via email when safety violations occur, with a cooldown to prevent alert spam. Uses an AI tool to avoid resending an alert too soon if the original infraction is unresolved.
- Interactive Safety Dashboard: A dashboard that offers worker registration, live webcam feed display, PPE compliance status, and safety alerts log, including worker lists, forms, alerts, charts (total, present workers, violations).
- Firestore Data Management: Utilize Firestore for storing and managing worker profiles, attendance records, alert logs, and face images. The system should organize the Firestore database.

## Style Guidelines:

- Primary color: Dark slate blue (#3F51B5) to convey authority and reliability.
- Background color: Light gray (#EEEEEE) for a clean, professional look.
- Accent color: A vivid orange (#FF5722) to draw attention to critical alerts and calls to action.
- Body and headline font: 'Inter', a grotesque-style sans-serif font, for a modern and neutral feel throughout the application.
- Use clear, standard safety icons for equipment, zones, and alert types.
- Employ a dashboard layout that balances real-time video feeds, tabular data, and graphical summaries of safety metrics.
- Use subtle transitions and loading animations to enhance user experience without distracting from critical safety information.