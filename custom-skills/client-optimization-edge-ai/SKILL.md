---
name: client-optimization-edge-ai
description: Client-Side Optimization & Edge AI Integration. Use when optimizing web performance, state management, asset caching, and leveraging Web-native AI (WebNN, WebLLM) for privacy and cost efficiency.
---

# Client Optimization & Edge AI

This skill focuses on maximizing web performance and leveraging the power of client-side AI for enhanced user experiences.

## Performance Optimization

- **State Management**: Efficiently managing application state to minimize re-renders (e.g., using Zustand, Jotai, or optimized React Context).
- **Asset Caching**: Implementing smart caching strategies for images, scripts, and data.
- **Low Latency**: Optimizing the critical rendering path and reducing Time to Interactive (TTI).

## Edge AI & Web-Native AI

- **Leveraging WebNN & WebLLM**: Utilizing browser-native APIs and lightweight models for on-device inference.
- **Privacy First**: Processing sensitive data on the client-side without sending it to a server.
- **Cost Efficiency**: Reducing server load by offloading AI tasks to the user's hardware.

## Optimization Checklist

1. **Bundle Size**: Are we using tree-shaking and dynamic imports to keep bundles small?
2. **Image Optimization**: Are images appropriately sized, compressed, and lazy-loaded?
3. **Memoization**: Are we using `useMemo` and `useCallback` where it truly benefits performance?
4. **Offline Support**: Is the application functional or gracefully degraded when offline?
5. **AI Model Selection**: Choosing the right lightweight model (e.g., Phi, Gemma-2b) for specific client-side tasks.
