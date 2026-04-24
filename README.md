# Finance Tracker Frontend (React)

The user interface for my finance tracker. I wanted something clean, fast, and responsive so I could check my spending on the go.

## 🛠 Lessons & Decisions

### Choosing Vite
I swapped from Create React App to **Vite** for this project. The difference in build speed and the "Hot Module Replacement" made the development process way less frustrating. It's much faster during local dev.

### State Management
I stuck with **React Hooks (`useState`, `useEffect`)** for managing the data. I considered Redux, but for an app this size, it felt like "over-engineering." Keeping the state local makes the code much easier to read and debug.

### Styling
I used a mix of **Bootstrap and custom CSS**. My priority was a functional UI that works on mobile, so I didn't spend too much time on complex animation libraries or heavy CSS frameworks.

### Things I skipped for now
* **Advanced Caching:** Right now, the app pulls fresh data from the API every time the page loads. In a production app, I’d use something like React Query to cache results, but for now, I wanted to ensure the data is always "live."
* **TypeScript:** I used standard JavaScript to prototype the UI quickly. I might refactor to TypeScript later if the component tree grows much larger.

---
