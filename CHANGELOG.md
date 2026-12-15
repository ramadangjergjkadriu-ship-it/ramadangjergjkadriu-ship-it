# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Feature 1 setup verification

- **Did:** Verified the existing Vite React + TypeScript starter and its Oxlint, Oxfmt, Husky, Vitest, and RTL setup.
- **Options considered:** No implementation choice was required because the starter already contains the mandated Feature 1 tooling; validation used the repository's pnpm scripts through Corepack.
- **Decision & justification:** Feature 1 setup was confirmed by verification rather than replaced or reconfigured.
- **Concepts explained:** The baseline checks distinguish harness integrity, static quality, formatting, behavior tests, and production compilation.
- **TODO:** Feature 2 layout and search state can proceed after the next component/state decision is planned and logged.

## 2026-12-08 — Feature 2 HTML5 layout direction

- **Did:** Planned and implemented the first Feature 2 slice: a calm blue, mobile-first dashboard with a top search panel, full-width result area, and semantic HTML5 structure.
- **Options considered:** Visual direction, result arrangement, semantic structure, and interaction emphasis were reviewed; the student selected a calm blue palette, top search/full-width results, form plus figure/figcaption, and mobile-first touch controls.
- **Decision & justification:** The student chose this direction for a clear, approachable weather app that prioritizes easy city search and comfortable small-screen use.
- **Concepts explained:** Semantic elements improve document structure and accessibility; CSS remains responsible for visual layout, while React state keeps the city input and units controlled.
- **TODO:** Add real weather fetching and loading/error states in Feature 3.

## 2026-12-08 — Units multi-select request

- **Did:** Recorded the requested behavior: allow metric and imperial together, store both variants in one location, and fetch both for a search. No implementation yet.
- **Options considered:** For fetching, fetch both unit variants or fetch one and convert the other. The student chose fetching both. The task's Feature 4 also specifies a fixed `SavedLocation` shape with one `units` value and one `weather` result.
- **Decision & justification:** Declined — chose to fetch both and store both variants in one entry, but gave no reason. Justification still owed.
- **Concepts explained:** Fetching both variants makes two requests; storing both in one saved entry requires changing the task's fixed data shape.
- **TODO:** Decide whether to retain the task's required single-units saved-location shape or explicitly proceed with a shape that diverges from Feature 4; provide a one-line reason for the multi-select behavior before implementation.

## 2026-12-08 — Note

- **Note:** `src/App.tsx` was edited directly by the student before this step (not through the AI-maintained implementation record); the existing city search state was noticed and preserved during the Feature 2 work.

## 2026-12-08 — Confirm task-defined units shape

- **Did:** Confirmed the search uses one `Units` choice (`metric` or `imperial`) and saved locations retain the Feature 4 `SavedLocation` shape; no code change was needed.
- **Options considered:** Keep both unit variants in one saved entry, or use the task-defined single `units` and `weather` fields. The task requirements in `docs/TASK.md`, Features 2 and 4, were reconsidered.
- **Decision & justification:** The student chose the task-defined single-unit shape to avoid diverging from Feature 4; they noted the multi-value approach would diverge from that requirement.
- **Concepts explained:** `Units` is a union type permitting exactly one of the two literal values at a time.
- **TODO:** None for the units data shape.

## 2026-12-08 — Search caching direction

- **Did:** Chose to use `localStorage` as a cache for search results; no API or effect code changed.
- **Options considered:** Persist and reuse results in `localStorage`, or rely on request cancellation with `AbortController` for in-flight requests. The student chose caching so results can be reused across searches.
- **Decision & justification:** The student chose a `localStorage` cache because it can act as a cache for all searches.
- **Concepts explained:** A cache can avoid repeat network work, while cancellation/ignoring stale responses prevents an older in-flight request from overwriting a newer search. These solve different problems and may be combined.
- **TODO:** Decide cache key; separately decide how effects handle overlapping requests and unmount cleanup.

## 2026-12-08 — Cache expiry duration

- **Did:** Chose a 10-minute expiry duration for cached search results; no code changed.
- **Options considered:** Reuse cached results indefinitely, expire them after a duration, or show cached results while fetching an update. The student chose expiry after 10 minutes.
- **Decision & justification:** The student chose a 10-minute expiry because it is enough to simulate results lasting for a user's session in the app.
- **Concepts explained:** Cache expiry limits how long a stored result is treated as reusable; request cleanup remains a separate effect responsibility.
- **TODO:** Decide the cache key; justification for the 10-minute duration is owed.

## 2026-12-08 — Ignore stale responses and cache results

- **Did:** Chose an `isCurrent` cleanup guard and saving successful search results in `localStorage`; no implementation code changed.
- **Options considered:** Abort an in-flight request or allow it to finish while ignoring results after effect cleanup. The student chose the `isCurrent` approach and wants earlier search results cached.
- **Decision & justification:** The student chose `isCurrent` and `localStorage` so previous results can be saved and reused.
- **Concepts explained:** Effect cleanup marks its request as no longer current, preventing stale UI updates; cache storage independently enables reuse.
- **TODO:** Decide what identifies a cache entry (normalized city and units, or resolved coordinates and units); justification for the 10-minute expiry is still owed.

## 2026-12-08 — Weather cache key

- **Did:** Chose resolved coordinates plus units as the weather-cache key; no implementation code changed.
- **Options considered:** Key by normalized city name and units, or by resolved coordinates and units. The student chose coordinates and units.
- **Decision & justification:** The student chose coordinates plus units because coordinates identify the city implicitly.
- **Concepts explained:** With a coordinate-based weather cache, the app must geocode a city before it can look up the forecast cache; equivalent city names that resolve to the same coordinates can reuse weather data.
- **TODO:** Decide how to handle coordinates' numeric precision for cache keys and whether to cache geocoding separately; justification for the 10-minute expiry is still owed.

## 2026-12-08 — Session-scoped weather cache

- **Did:** Changed the planned weather-result cache storage from `localStorage` to `sessionStorage`; no implementation code changed.
- **Options considered:** Persist cache entries across browser sessions with `localStorage`, or limit them to the current tab session with `sessionStorage`. The student chose `sessionStorage` to match their intent that results last only for the user's app session.
- **Decision & justification:** The student chose `sessionStorage` because it aligns the cached results' lifetime with the app session.
- **Concepts explained:** `sessionStorage` is cleared when the tab's session ends; the previously selected 10-minute TTL can still expire entries during a long session. This cache is separate from required saved-location persistence, which remains `localStorage` via `useLocalStorage` under Feature 5.
- **TODO:** Decide coordinate precision and whether geocoding is cached. Existing cache-key and stale-response decisions remain: resolved coordinates plus units, and an `isCurrent` cleanup guard.

## 2026-12-08 — Separate search cache and saved-location persistence

- **Did:** Confirmed two distinct storage purposes: search-result cache in `sessionStorage` with a 10-minute TTL, and saved locations persisted through `useLocalStorage` in `localStorage` using the task's required `SavedLocation` shape.
- **Options considered:** Session-only versus persistent weather cache, and keeping saved-location persistence separate using the required fields. The student chose `sessionStorage` for transient weather results and `localStorage` for saved locations.
- **Decision & justification:** The student chose the required `useLocalStorage` persistence and data shape for saved locations, while the separate search cache behavior is outside the task's specified storage requirements.
- **Concepts explained:** `sessionStorage` cache entries and saved locations have separate lifetimes and purposes; the prescribed saved-location record remains one units value and one optional weather value.
- **TODO:** Decide coordinate precision and whether to cache geocoding. The `isCurrent` effect cleanup decision is recorded separately.

## 2026-12-08 — Saved-location state management

- **Did:** Chose `useReducer` for the saved-locations collection and per-item fetch lifecycle.
- **Options considered:** `useState` or `useReducer`, weighing how add/remove/refetch updates stay consistent, how per-item `idle → loading → success/error` transitions are represented, and how the update logic can be unit-tested. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Declined — chose `useReducer` but gave no reason. Justification still owed.
- **Concepts explained:** A reducer centralizes state transitions as pure updates, which can be tested independently; `useState` remains an alternative.
- **TODO:** Student justification owed before implementing collection state or reducer logic.

## 2026-12-08 — Saved-location user actions

- **Did:** Defined the required user actions as buttons: `add`, `remove`, and `refetch` for saved locations. No code changed.
- **Options considered:** Button controls for each explicit action; the interaction follows Feature 4 of `docs/TASK.md`.
- **Decision & justification:** The student chose the action names `add`, `remove`, and `refetch`; no further justification was provided.
- **Concepts explained:** Each button should trigger an action scoped to the current result or its associated saved location.
- **TODO:** Decide the `add` payload and provide the `useReducer` justification before implementation.

## 2026-12-08 — Per-location reducer action identifiers

- **Did:** Chose `cacheKey: string` as the identifier payload for `remove` and `refetch` actions; no code changed.
- **Options considered:** Target actions by item ID or by cache key. The student chose `cacheKey`.
- **Decision & justification:** The student chose `{ action: 'remove', cacheKey: string }` and `{ action: 'refetch', cacheKey: string }`; the reason for using this identifier is not yet stated.
- **Concepts explained:** A discriminated action uses an action name and a typed payload to identify the state transition and its target.
- **TODO:** Confirm reducer actions use the saved location `id` and that the cache-key conversion belongs outside the reducer; decide the `add` payload and provide the `useReducer` justification before implementation.

## 2026-12-08 — Location ID and cache key proposal

- **Did:** Proposed using the saved location ID and deriving a `cache_<id>` key; no code changed.
- **Options considered:** Use the saved location ID directly for reducer actions, or pass a separate cache key. The student proposed converting the ID to a `cache_<id>` key.
- **Decision & justification:** Unresolved — the cache-key conversion point is not clear yet, and no reason for the ID/key design was stated.
- **Concepts explained:** Reducers should stay pure and update saved-location state; sessionStorage reads/writes belong outside the reducer, such as in an effect or cache helper.
- **TODO:** Confirm reducer `remove`/`refetch` actions carry the saved location `id`, with the cache key derived separately outside the reducer; specify the fields for `add` and give the `useReducer` justification before implementation.

## 2026-12-08 — Add action payload direction

- **Did:** Chose for `add` to receive only the fields needed to create a saved location, rather than a pre-built `SavedLocation` object; no code changed.
- **Options considered:** Pass a complete `SavedLocation` object, or pass creation fields and let the reducer complete the record. The student chose creation fields only.
- **Decision & justification:** The student chose a payload with only the fields needed to create a saved location.
- **Concepts explained:** The reducer can generate/default lifecycle fields such as initial status while the action carries the source result data.
- **TODO:** Student to specify the actual `add` fields and the storage-key prefix; provide their `useReducer` justification before implementation.

## 2026-12-08 — Saved-location IDs and storage key

- **Did:** Confirmed `remove` and `refetch` target the saved location's `id`; the `localStorage` key for saved-location persistence should have a prefix. No code changed.
- **Options considered:** Use the saved location `id` for reducer actions and derive a prefixed storage key for the saved-locations collection. The student chose the saved-location ID for both actions and requested a storage-key prefix.
- **Decision & justification:** The student chose the saved location's `id` as the `remove`/`refetch` target and wants a prefixed `localStorage` key; the actual prefix remains unspecified.
- **Concepts explained:** `remove`/`refetch` action IDs are separate from the key used by `useLocalStorage` to persist the whole collection; weather cache keys (coordinates + units) are a third, separate concern.
- **TODO:** Specify the `add` source fields before implementing reducer action typing.

## 2026-12-08 — Reducer rationale and storage key

- **Did:** Finalized the saved-location storage key as `weather-dashboard:saved-locations` and recorded the `useReducer` choice and reason.
- **Options considered:** For collection state, `useState` or `useReducer`; rationale compared how each handles action payloads and returns updated state. For persistence, a prefixed or unprefixed localStorage key.
- **Decision & justification:** The student chose `useReducer` because it accepts payloads and returns state; the student chose the prefixed key `weather-dashboard:saved-locations`.
- **Concepts explained:** Reducers map current state and an action payload to next state; persistence uses a separate storage key.
- **TODO:** Specify the `add` source fields before implementing reducer action typing.

## 2026-12-08 — Add saved location without refetch

- **Did:** Chose to save the current result's weather with a new location and initialize its status as `success`, without another fetch.
- **Options considered:** Add the location and start a per-item fetch immediately, or copy the already-fetched current weather into the saved entry. The student chose the latter.
- **Decision & justification:** The student chose `success` because the current result already contains successfully fetched weather, so saving it need not issue another request.
- **Concepts explained:** The saved result can begin in `success` because weather data exists; later per-item refetch can transition through the lifecycle.
- **TODO:** None for the `add` payload fields: `name`, `latitude`, `longitude`, `units`, and `weather`; the reducer generates `id` and initializes `status` as `success`.

## 2026-12-08 — Feature 3 staged loading and errors

- **Did:** Chose stage-specific loading and error feedback: distinguish finding a city from loading its forecast, and distinguish city-not-found from network/API failures. No code changed.
- **Options considered:** A single general loading/error state, or stage-specific loading and errors across geocoding and forecast requests. The student chose stage-specific feedback.
- **Decision & justification:** Declined — chose stage-specific loading and errors but gave no reason. Justification still owed.
- **Concepts explained:** Geocoding and forecast are sequential stages; distinct messages can identify where the request failed.
- **TODO:** Decide whether a failed new search leaves the previous successful result visible; justification for stage-specific feedback is owed.

## 2026-12-08 — Search failure screen behavior

- **Did:** Chose to show an error page with a try-again prompt after a search failure; no code changed.
- **Options considered:** Keep the previous successful weather result visible alongside the error, or replace the result area with an error page and retry guidance. The student chose the error-page approach.
- **Decision & justification:** The student chose the error page because it clearly prompts the user to try again.
- **Concepts explained:** Error state can provide recovery guidance while stage-specific messages tell what failed.
- **TODO:** None for failed-search display behavior.

## 2026-12-08 — Note

- **Note:** Student asked to implement all remaining work in one go; declined and continued coaching one planned slice at a time.

## 2026-12-08 — Geocode before forecast cache lookup

- **Did:** Chose to geocode each submitted city search before checking the forecast cache; no code changed.
- **Options considered:** Cache geocoding results too, or geocode on every search and then check the forecast cache using resolved coordinates and units. The student chose geocoding each search.
- **Decision & justification:** The student chose to geocode each search because geocoding is important to keep the result live.
- **Concepts explained:** With a coordinates + units forecast-cache key, the city must first be geocoded to get coordinates; a forecast-cache hit can then avoid the weather request.
- **TODO:** None.

## 2026-12-08 — Search state sketch

- **Did:** Chose a stage value for loading and separate input/submitted city values, with errors represented as `string | null`; no code changed.
- **Options considered:** A boolean versus stage-based loading; one city value versus separate input and submitted values; `null` versus empty-string no-error representation. The student chose stage-based loading, separate city values, and `null` for no error.
- **Decision & justification:** The student chose separate values so edits to the search input do not change which city the current result belongs to; chose `string | null` so no error is distinct from an error message.
- **Concepts explained:** A stage union distinguishes idle, geocoding, and forecast work; separating draft input from submitted search keeps results associated with the submitted request.
- **TODO:** Implement this small search-state slice.

## 2026-12-08 — Search loading stage names

- **Did:** Confirmed the search stage values `idle | geocoding | forecast`; success and error return loading to `idle`.
- **Options considered:** Choose explicit stage labels for idle, geocoding, and forecast activity. The student confirmed these names.
- **Decision & justification:** The student accepted `idle | geocoding | forecast` to distinguish the two progress stages; terminal outcomes return to `idle`.
- **Concepts explained:** The stage state describes active work; a separate result and `string | null` error represent completed success or failure.
- **TODO:** Implement the selected state model in a small step.

## 2026-12-08 — Search-state implementation shape

- **Did:** Initially chose separate `useState` calls, then reconsidered in favor of one `useState` object. Result should contain all relevant returned data and error uses `string | null`.
- **Options considered:** Group related search fields in one object or keep each in separate calls; object updates preserve other fields, while separate calls spread related state across declarations.
- **Decision & justification:** The student chose one state object because they have experience choosing this approach while implementing web apps.
- **Concepts explained:** `null` represents no error and a string represents a user-readable error; object updates should preserve fields not being changed.
- **TODO:** Clarify the exact result fields before implementation.

## 2026-12-08 — Refetch failure behavior

- **Did:** Chose to clear the saved item's previous weather and show an error when its individual refetch fails; no code changed.
- **Options considered:** Keep stale weather visible alongside the error, or clear it and show the error. The student chose clearing the prior result.
- **Decision & justification:** The student chose to clear the previous weather because showing stale data with a label would take additional implementation time.
- **Concepts explained:** In the reducer's refetch-failure transition, `weather` can be removed and a human-readable `error` set while status becomes `error`.
- **TODO:** Specify the result fields for display/cache/saving and reason for clearing weather is owed.

## 2026-12-08 — Refetch success behavior

- **Did:** Chose for successful refetch to replace the item's weather, set status to `success`, and clear any prior error; no code changed.
- **Options considered:** Preserve or replace the previous weather on successful refetch, and retain or clear the previous error. The student chose replace and clear.
- **Decision & justification:** The student chose to show the newly fetched weather, mark success, and remove the prior error.
- **Concepts explained:** Success transition updates the weather and status and removes the optional error property.
- **TODO:** Specify the result fields for display/cache/saving; reason for clearing weather on failure is still owed.

## 2026-12-09 — Normalize temperatures for storage

- **Did:** Chose to convert Open-Meteo Fahrenheit temperatures to Celsius for the required `weather.tempC` field; no code changed.
- **Options considered:** Convert API temperatures to Celsius for canonical storage, or change the saved weather shape to retain selected units. The student chose conversion.
- **Decision & justification:** The student chose Celsius conversion to conform to the required `tempC` field in `SavedLocation`.
- **Concepts explained:** A canonical Celsius value can be stored consistently while the UI can format it according to the selected display units.
- **TODO:** Decide the exact search-result fields to retain and the multi-geocoding-result selection behavior.

## 2026-12-09 — Refetch reducer action design

- **Did:** Chose separate refetch-started, refetch-succeeded, and refetch-failed actions targeting an item by ID; no code changed.
- **Options considered:** Distinct action per transition, or one general status-update action with optional weather/error fields. The student chose distinct actions.
- **Decision & justification:** The student chose distinct actions because the action types are more manageable and clearer.
- **Concepts explained:** Distinct actions can require transition-specific payloads and reduce invalid combinations.
- **TODO:** Decide whether existing weather remains or clears while refetch is loading before implementing the reducer.

## 2026-12-09 — Retain weather during refetch

- **Did:** Revised the earlier refetch-failure decision: keep the previous weather visible while the same saved city is refetching, and retain it if the refetch fails while showing the error.
- **Options considered:** Clear old weather at refetch start/failure, or preserve it alongside loading/error states. The student chose to preserve weather for the same city.
- **Decision & justification:** The student wants the loading state shown while keeping the old reading for the same city if refresh fails.
- **Concepts explained:** `status` and `weather` can represent different facts: a saved item may have `status: 'error'` and still contain its last successful weather; the error explains the latest refresh failure.
- **TODO:** Reducer `refetch-started` should set status to `loading` without deleting weather; `refetch-failed` should set error/status while preserving weather. This supersedes the earlier decision to clear weather on failure.

## 2026-12-09 — Duplicate saved-location behavior

- **Did:** Chose to replace an already-saved location when the same normalized city and units are added again; preserve the existing saved item's ID on replacement; no code changed.
- **Options considered:** Allow duplicates, ignore the add, or replace/update the existing saved entry; identify duplicates by normalized city + units or coordinates + units. The student chose replacement by normalized city + units and retaining the existing ID.
- **Decision & justification:** The student chose normalized city name + units because coordinates are unfamiliar and city-based matching seems easier to implement; keeping the ID preserves the saved item's identity.
- **Concepts explained:** Normalization could include trimming whitespace, ignoring case, or treating accented characters (for example, `é`) as equivalent to unaccented ones (`e`).
- **TODO:** None for duplicate matching: trim whitespace, ignore letter case and accents; preserve existing ID on replacement.

## 2026-12-09 — Accent-insensitive city matching

- **Did:** Chose accent-insensitive city-name matching for duplicate detection, in addition to trimming and case-insensitive comparison; no code changed.
- **Options considered:** Compare names with trimming/case normalization only, or also treat accented and unaccented letters as equivalent. The student chose accent-insensitive matching.
- **Decision & justification:** The student chose to ignore accents because users can type city names without accents and still get the intended matching result.
- **Concepts explained:** Unicode normalization can decompose accented characters, allowing combining marks to be removed before comparison.
- **TODO:** No further duplicate identity decisions remain.

## 2026-12-09 — Persistence hook uses useEffect

- **Did:** Chose to read saved locations from `localStorage` in `useEffect` after mount; no code changed.
- **Options considered:** Read storage synchronously during state initialization, or read after mount in an effect. The student chose the effect-based read.
- **Decision & justification:** The student chose the after-mount read because the task includes loading/error states.
- **Concepts explained:** An effect-based read happens after the initial render; an initial loading state can communicate that saved values are being loaded. Weather request loading/error requirements are separate from storage-read behavior.
- **TODO:** None for persistence timing: read after mount and write updated state via an effect. Decide handling of storage access/parse failures and write errors before implementation.

## 2026-12-09 — Persist state changes in an effect

- **Did:** Chose to write saved-location updates to `localStorage` through a `useEffect`; no code changed.
- **Options considered:** Persist in an effect that observes saved state, or write storage in a wrapped setter. The student chose the effect.
- **Decision & justification:** The student chose an effect because it is appropriate for synchronizing updated state to browser storage; they described updating storage from within the effect function.
- **Concepts explained:** The effect observes state as a dependency and writes the latest value; storage access errors should be surfaced rather than silently ignored.
- **TODO:** None for storage failure handling; implement by checking errors in the hook's effects and exposing a clear browser-storage message.

## 2026-12-09 — Browser storage error feedback

- **Did:** Chose to detect storage read/parse/write failures within the persistence effects and show a clear browser-storage message; no code changed.
- **Options considered:** Expose a storage error from the hook for the parent UI to render, or render the message directly inside the hook. The student chose checking errors in the effect and showing a clear message; where the message is rendered still needs clarification.
- **Decision & justification:** The student chose explicit storage checks and a clear browser-storage message so users understand that saved-location storage is unavailable or invalid.
- **Concepts explained:** Error handling can be performed in the effect, but hooks should expose state rather than render UI directly; the component can render the message from hook-provided error state.
- **TODO:** None for storage failure reporting; hook returns an error state and parent renders a clear message.

## 2026-12-09 — Expose storage errors to the UI

- **Did:** Chose for `useLocalStorage` to return `storageError` for the parent component to render; no code changed.
- **Options considered:** Return an error value from the hook for parent presentation, or couple the hook to a UI component/message. The student chose returning the error value.
- **Decision & justification:** The student chose to return `storageError` from the hook.
- **Concepts explained:** Custom hooks expose state and behavior; components render UI based on returned state.
- **TODO:** None for this error-presentation choice.

## 2026-12-10 — Reducer-owned persistence state

- **Did:** Chose Option B: the reducer owns the saved-location list, while `useLocalStorage` reads stored data and provides storage synchronization; no code changed.
- **Options considered:** Let the custom hook own the persisted list, or keep the reducer as the source of truth and use the hook for storage. The student chose reducer-owned state.
- **Decision & justification:** The student chose Option B because it is simpler to update local storage using hooks when reducer state changes.
- **Concepts explained:** A single reducer-owned list avoids having competing copies; the hook can expose loaded data/status and a save operation, while an effect synchronizes reducer updates to storage.
- **TODO:** Plan/implement the `hydrate` reducer action and a loaded-state write guard.

## 2026-12-10 — Persistence hydration flow

- **Did:** Chose Option A: show a loading gate while storage loads, dispatch a hydrate action with saved locations, and prevent persistence writes until hydration completes; no code changed.
- **Options considered:** Gate and hydrate the existing reducer, or mount the reducer only after storage loads. The student chose the gate plus hydrate action.
- **Decision & justification:** The student chose the explicit loading gate and hydrate action because they want to learn a different approach.
- **Concepts explained:** Hydration populates reducer state from persisted data; writes must wait until hydration completes so the initial empty state cannot overwrite saved locations.
- **TODO:** Define how the blocking storage error can be dismissed/retried, and ensure the save effect remains disabled after failed storage reads.

## 2026-12-10 — Empty and failed storage hydration behavior

- **Did:** Chose to skip the hydrate dispatch when storage is empty and keep the reducer's initial state; for malformed or unavailable storage, chose not to hydrate and to show a blocking storage error. No code changed.
- **Options considered:** For empty storage, dispatch `hydrate([])` or skip dispatch; for storage failure, hydrate empty and continue, block with an error, or offer retry. The student chose skip for empty storage and block on failure.
- **Decision & justification:** The student chose to skip dispatch for empty storage because there is time for a more robust solution; chose a blocking error for malformed/unavailable storage, assuming users can look up the issue.
- **Concepts explained:** Empty storage and failed storage are distinct outcomes; the reducer can remain at its initial empty state for the former, while hydration and persistence writes must be gated on a successful storage read to avoid overwriting unknown data.
- **TODO:** Keep storage writes disabled after a failed read; implement retry by rerunning the read effect.

## 2026-12-10 — Storage error recovery

- **Did:** Chose a Retry button on the blocking storage error view to rerun the storage read; no code changed.
- **Options considered:** Retry by reloading the page or provide an in-app retry control. The student chose an in-app Retry button.
- **Decision & justification:** The student chose Retry so the user can remain involved and take action within the app.
- **Concepts explained:** An effect can rerun in response to a retry token/state change; failed reads must not trigger persistence writes.
- **TODO:** None for retry control; keep write gating tied to successful hydration.

## 2026-12-09 — Feature 6 effect wiring decisions

- **Did:** Chose one search effect to handle geocoding, an effect within each saved-location row for individual refetch, forecast-cache checks on lookup, and a request identity/token checked before applying results. No code changed.
- **Options considered:** Single or split search effects; row-level or parent-level refetch effect; lookup-time, read-cleanup, or periodic cache expiry handling; local `isCurrent` flag or request identity/token for stale response protection.
- **Decision & justification:** The student chose a row-level refetch effect because the component-local request pattern resembles their understanding of GraphQL components; lookup-time cache expiry because they prefer it over cleanup or a timer; and request identity/token because it makes requests easier to identify. Search effect choice: one effect handles geocoding.
- **Concepts explained:** Row-level effects must still dispatch outcomes to the shared reducer; lookup-time expiry means an expired entry is replaced when requested, not proactively removed. Request identity guards result application but does not itself cancel network work.
- **TODO:** Define request-ID generation and confirm how row effects observe reducer request state before implementation.

## 2026-12-09 — Search effect cache and forecast flow

- **Did:** Confirmed the single search effect owns geocoding, forecast-cache lookup, and the forecast fetch when cache data is missing or expired; no code changed.
- **Options considered:** Stop after geocoding and pass data to another effect, or keep the sequential geocode → cache lookup → forecast flow in one search effect. The student chose the single effect flow.
- **Decision & justification:** The student chose the single effect to fetch and show latest data when a cache entry is old, using the lookup-time 10-minute expiry.
- **Concepts explained:** A fresh cache hit may be reused; a miss or expired entry triggers a new forecast request, then refreshes the cache.
- **TODO:** Define request-ID generation and confirm how row effects observe reducer request state before implementation.

## 2026-12-09 — Reducer-driven row refetch effects

- **Did:** Chose for reducer state to trigger each row's refetch effect, with request identity stored in shared state/actions; no code changed.
- **Options considered:** Row-local trigger, reducer-driven trigger, or parent-coordinated trigger; local per-row identity or request identity in shared reducer actions/state. The student chose reducer-driven triggering and shared identity.
- **Decision & justification:** The student chose centralized reducer triggering and shared request identity, relating the pattern to Redux Saga.
- **Concepts explained:** The reducer remains pure; effects observe a request marker/ID, perform work, then dispatch lifecycle outcomes. This trigger/ID state extends beyond the required `SavedLocation` fields, so it may be managed alongside the collection rather than added to each persisted item.
- **TODO:** Decide where the incrementing request counter lives and how it is initialized; keep request identity transient and outside persisted `SavedLocation` records.

## 2026-12-09 — Refetch request counter

- **Did:** Chose an incrementing counter in the saved-locations reducer's transient state for refetch request identities; no code changed.
- **Options considered:** Generate a unique request ID in the button handler, or maintain an incrementing counter in the shared reducer alongside saved locations. The student chose the shared reducer state.
- **Decision & justification:** The student chose shared reducer transient state alongside saved locations to keep refetch coordination centralized.
- **Concepts explained:** The counter is transient coordination state, separate from persisted `SavedLocation` records; the reducer can increment it purely when processing a refetch action.
- **TODO:** Decide how request IDs are scoped among simultaneous rows and what happens if one row receives repeated refetch triggers before the prior request completes.

## 2026-12-09 — Row refetch props and overlap behavior

- **Did:** Chose for the parent to pass each saved row the refetch request identity it needs through props; stated that the parent updates each component with the request it needs. No code changed.
- **Options considered:** Rows read request state through props or use another shared-state mechanism; the student chose props. For overlapping refetches, each row should respond to the request identity assigned to it by the parent.
- **Decision & justification:** The student chose props so each row receives its own request update from the parent; reason not yet stated.
- **Concepts explained:** Props let the parent provide row-specific request triggers while rows dispatch their outcomes to the reducer.
- **TODO:** None for request identity scope; define duplicate-click behavior before implementation.

## 2026-12-09 — Per-location request identity

- **Did:** Chose a separate active request ID per saved location; no code changed.
- **Options considered:** One global latest ID, an ID per location, or a request ID plus location ID in each action. The student chose per-location IDs.
- **Decision & justification:** The student chose an ID per saved location because the app should show the latest data for each location independently.
- **Concepts explained:** Per-location request identities let different rows refetch concurrently while a newer request for one row can be distinguished from older requests for that same row.
- **TODO:** Decide the debounce interval and provide a reason for the repeated-refetch policy; confirm whether abort supplements the existing request-identity guard.

## 2026-12-09 — Repeated refetch policy

- **Did:** Chose a 250 ms debounce per saved location; abort the previous request if a newer refetch starts, and retain the per-location request-ID check as a backup. No code changed.
- **Options considered:** Disable repeat clicks, supersede immediately, or debounce; debounce intervals considered at 250, 400, and 600 ms. For stale-result protection, abort only or abort plus request-ID guard. The student chose 250 ms and both safeguards.
- **Decision & justification:** The student chose 250 ms as a sufficient initial debounce, with additional repeated clicks still debounced if the request has already finished; retain request-ID backup alongside aborting.
- **Concepts explained:** Debouncing coalesces rapid triggers; abort reduces unnecessary work, while request identity prevents stale outcomes from being applied if an abort races with completion.
- **TODO:** None for transient controller storage; clean up map entries on completion, abort, and item removal during implementation.

## 2026-12-09 — Saved-location ID generation

- **Did:** Chose to generate a saved-location ID before dispatch and include it in the `add` action; no code changed.
- **Options considered:** Generate an ID before dispatch, or derive a deterministic ID from normalized city and units. The student chose pre-dispatch ID generation.
- **Decision & justification:** Declined — chose pre-dispatch ID generation but has not yet given a reason. Justification still owed.
- **Concepts explained:** Keeping randomness outside the reducer preserves reducer purity; the reducer receives the ID as part of the action payload.
- **TODO:** Student to provide a one-line reason, then draft the add payload type with ID and required location/weather fields.

## 2026-12-09 — Feature 7 Error Boundary direction

- **Did:** Chose a global class-based Error Boundary around the app, using `getDerivedStateFromError` and `componentDidCatch`; no code changed.
- **Options considered:** Place the boundary around the whole app or only a smaller subtree; the student chose a global boundary. Error Boundary design details remain open.
- **Decision & justification:** The student chose a global class component boundary using React's render-error lifecycle methods.
- **Concepts explained:** `static getDerivedStateFromError` updates state for rendering fallback UI; `componentDidCatch` can log the error. Error Boundaries catch render errors in descendants, not event-handler or asynchronous errors.
- **TODO:** Decide logging destination and test-trigger placement; fallback/recovery chosen below. Reading: `docs/README.md` → Error Boundary link.

## 2026-12-09 — Error Boundary fallback

- **Did:** Chose a friendly full-page 500 error fallback with a brief message in its header area and a refresh button; no code changed.
- **Options considered:** Concise retry message versus fuller recovery UI; in-boundary reset versus refreshing the page. The student chose a friendly 500-style page and refresh.
- **Decision & justification:** The student chose a brief, non-technical fallback-header message to explain the issue without exposing developer details; the refresh button gives a clear recovery action.
- **Concepts explained:** A refresh button can reload the page to reset the app after a render failure; `componentDidCatch` receives the error while the fallback can show only user-friendly copy.
- **TODO:** Decide the logging destination; the required test-trigger button location is recorded below.

## 2026-12-09 — Error Boundary test trigger placement

- **Did:** Chose to place the test-trigger button in the normal app header; no code changed.
- **Options considered:** Place the trigger in the normal header or another app area. The student chose the normal header, noting its location is not specified in the task.
- **Decision & justification:** The student chose the normal app header for the test-trigger control.
- **Concepts explained:** The task requires a trigger to demonstrate the boundary; triggering a render error displays the global fallback, replacing the normal app view.
- **TODO:** Decide where `componentDidCatch` logs the error.

## 2026-12-09 — Error reporting demo direction

- **Did:** Chose a modal that opens automatically when the boundary catches an error, with a simulated report button that returns a mock report ID; no code changed.
- **Options considered:** Open the modal automatically or after a user click; after simulated reporting, show confirmation, close, or show a mock ID. The student chose automatic opening and a mock report ID.
- **Decision & justification:** The student chose automatic presentation when an error is caught and a mock ID to demonstrate reporting without a real service.
- **Concepts explained:** The boundary captures the technical error while user-facing text stays friendly; the report action is explicitly simulated.
- **TODO:** No external error-reporting destination; modal overlays the 500 fallback.

## 2026-12-09 — Error logging destination

- **Did:** Chose no external technical-error logging destination for this task because the app has no backend; no code changed.
- **Options considered:** Browser console or an external reporting service. The student chose no reporting destination for this task.
- **Decision & justification:** The student chose not to configure a technical logging destination because there is no backend.
- **Concepts explained:** A mock report ID is only a UI demonstration and does not transmit or persist an error report.
- **TODO:** None for error logging destination.

## 2026-12-09 — Defer Feature 8 test planning

- **Did:** Deferred planning and writing Feature 8 tests until after implementation; student will handle the tests themselves.
- **Options considered:** Plan the test strategy and cases before implementation, or defer testing work until the app implementation is in place. The student chose to defer and own the tests.
- **Decision & justification:** Deferred by student — revisit Feature 8 after implementation; student wants to write the tests themselves.
- **Concepts explained:** Feature 8 still requires Vitest + RTL tests, mocked external calls, and the stated coverage thresholds.
- **TODO:** Revisit Feature 8 testing after implementation and verify the test/coverage requirements.

## 2026-12-09 — Centralized abort-controller storage

- **Did:** Chose a parent-level `useRef<Map<id, AbortController>>` for per-location transient controllers; no code changed.
- **Options considered:** Store one controller in each row's ref or keep a controller map in a parent ref. The student chose the parent map.
- **Decision & justification:** The student chose centralized controller storage because they want to learn a centralized approach.
- **Concepts explained:** `useRef` preserves mutable values without re-rendering; controllers stay outside reducer state and persisted data. Map entries need cleanup when requests settle or a location is removed.
- **TODO:** None for the controller-storage decision; ensure lifecycle cleanup when implementing.

## 2026-12-09 — Numeric refetch request IDs

- **Did:** Chose `number` for refetch `requestId` values, matching the incrementing counter decision.
- **Options considered:** Represent the counter/request identity as a number, or convert the counter to a string. The student chose `number`.
- **Decision & justification:** Declined — chose numeric request IDs but did not give a reason. Justification still owed.
- **Concepts explained:** Saved location `id` remains a string; `requestId` is a separate numeric transient value used to reject stale completions.
- **TODO:** Confirm missing-key typing for `activeRequestIds`; align refetch-start action with reducer-generated IDs, then update reducer signature and transitions.

## 2026-12-09 — Pass active request ID through row props

- **Did:** Confirmed the parent passes each row its active refetch request ID through props; no code changed.
- **Options considered:** Deliver the row's request identity through props or another shared-state mechanism. The student confirmed props.
- **Decision & justification:** The student chose props so the row can observe the request ID assigned to its location.
- **Concepts explained:** The refetch-start action changes shared reducer state; the parent re-renders and passes the new ID to the matching row, whose effect can observe it.
- **TODO:** Implement request start and row effect incrementally after the reducer state/action types are corrected.

## 2026-12-09 — Transient reducer state shape

- **Did:** Proposed `LocationsState` with `locations`, `activeRequestIds`, and `nextRequestId` for per-location transient refetch coordination.
- **Options considered:** Keep only locations in reducer state, or include request IDs and counter alongside them; the student chose the combined transient-state shape. For the map, `Record<string, number>` or `Partial<Record<string, number>>`; the student chose the partial record.
- **Decision & justification:** The student chose `Partial<Record<string, number>>` because restored locations from localStorage may not have an active request ID.
- **Concepts explained:** `activeRequestIds` should not be persisted in `SavedLocation`; a request-start action can increment `nextRequestId` and set that location's active ID.
- **TODO:** Implement the reducer's `refetch-started` transition: increment the counter, record the new ID for the location, set status to loading, preserve weather, and clear any prior error.

## 2026-12-09 — Ignore refetch start for unknown location

- **Did:** Chose for `refetch-started` to return the same state when its ID is not in the saved locations; no code changed.
- **Options considered:** Create transient request state for any ID, or ignore a start action for a missing location. The student chose unchanged state.
- **Decision & justification:** The student chose to return state unchanged because a missing-location refetch is not a happy-path case.
- **Concepts explained:** This guard avoids incrementing the counter or creating an orphan active-request entry for an invalid target.
- **TODO:** Add the missing-location guard to `refetch-started` during reducer implementation.

## 2026-12-09 — Clear refetch error on retry

- **Did:** Chose to clear a saved item's previous error as soon as a new refetch attempt begins; no code changed.
- **Options considered:** Keep the prior error visible until success, or clear it at refetch start. The student chose clearing at start.
- **Decision & justification:** The student chose to clear the error immediately when a new attempt begins.
- **Concepts explained:** The refetch-started transition sets `status: 'loading'`, preserves old weather, and removes `error`; later success/failure determines the outcome.
- **TODO:** Implement the reducer transition according to the agreed state shape.

## 2026-12-09 — Duplicate replacement during active refetch

- **Did:** Chose most-recently-completed-request-wins when a duplicate search replaces a saved entry while its refetch is in flight; no code changed.
- **Options considered:** Most-recently-submitted search wins by invalidating the active refetch, or most-recently-completed request wins by allowing the active refetch to update the replacement entry. The student chose most-recently-completed.
- **Decision & justification:** The student chose most-recently-completed-request-wins; a reason was not provided.
- **Concepts explained:** The active request ID remains valid across duplicate replacement, so its completion can still update the entry; a later-started request for that same item supersedes it only if the active ID is replaced.
- **TODO:** None for this behavior choice; ensure replacement preserves the active request ID in transient state.

## 2026-12-09 — Refetch action/state type draft

- **Did:** Student shared a draft with `refetch-started` carrying only `id`, completion actions carrying numeric `requestId`, and a transient `LocationsState`; student clarified that their prior “yes” approved these types, not a behavior for refetching a removed location.
- **Options considered:** None newly decided; this records the student's clarification of the prior response.
- **Decision & justification:** Unresolved (not student's call) — the previous note about ignoring start for a removed location was based on my misinterpretation, not a student decision.
- **Concepts explained:** Type declarations must use `export interface` / `export type` at their definitions; bare declarations such as `export type SavedLocation;` are invalid TypeScript.
- **TODO:** Replace the bare export statements with exports on original declarations; ensure `Units` and `Status` are declared or imported. Behavior for a refetch-started action after removal remains undecided.

## 2026-12-10 — Mark empty storage hydration complete

- **Did:** Added a `hydrate-empty` reducer action to mark hydration complete when storage contains no locations.
- **Options considered:** Skip dispatch for empty storage, dispatch `hydrate([])`, or use a separate completion flag. Considered how the reducer tracks hydration in both empty and nonempty cases.
- **Decision & justification:** The student chose `hydrate-empty` “because we have now a new value boolean that needs to be in the reducers state.”
- **Concepts explained:** The hydration flag prevents persistence from saving the reducer’s initial state before stored data has been handled.
- **TODO:** Run the project checks.

## 2026-12-11 — Redesign storage read lifecycle

- **Did:** Chose to redesign the `useLocalStorage` read lifecycle rather than suppress the pre-commit lint error; no implementation changed.
- **Options considered:** Keep the effect-based read with a narrow lint suppression, or redesign the read lifecycle to avoid synchronous state updates in the effect. Considered the hook’s loading, retry, and SSR behavior.
- **Decision & justification:** The student chose the redesign “because husk pre-commit flags it as a non best practice.”
- **Concepts explained:** A state update directly triggered by an effect can cause an avoidable extra render; the read lifecycle needs to account for SSR and retry as well.
- **TODO:** Use a lazy state initializer for the initial read, with a guarded fallback when `window` is unavailable; retain the storage event subscription and retry behavior.

## 2026-12-11 — Initialize localStorage state lazily

- **Did:** Selected reading `localStorage` during lazy state initialization; no hook implementation changed.
- **Options considered:** Lazy initialization with a guarded server fallback and a storage-event effect, or a `useSyncExternalStore` subscription with a server snapshot and explicit retry trigger.
- **Decision & justification:** The student chose lazy initialization “because this one sounds impler.”
- **Concepts explained:** `localStorage` is unavailable during server rendering, so a lazy initializer must guard access to `window`; the effect can remain for external storage events, while retry can perform a deliberate new read.
- **TODO:** Implement the selected hook design and verify its loading/error/retry behavior.

## 2026-12-11 — Repeated local-storage setter calls

- **Did:** Chose not to add a ref solely to support multiple setter calls before a render.
- **Options considered:** Track the latest snapshot in a ref for sequential functional updates, or rely on setter calls requesting the same resulting value and keep the simpler state-based callback.
- **Decision & justification:** The student chose the simpler behavior because consecutive calls ask to set the same result.
- **Concepts explained:** Repeating the same direct value is idempotent; updater functions that depend on the previous value can produce different results on successive calls.
- **TODO:** Keep in mind that if callers use multiple functional updates before a render, they may need latest-value ref handling.

## 2026-12-11 — Track the latest local-storage snapshot in a ref

- **Did:** Chose option 3: retain the updater-function setter and track the latest snapshot in a ref; no hook implementation changed.
- **Options considered:** Keep current render-snapshot semantics, accept direct values only, or track the latest snapshot in a ref for sequential updater calls.
- **Decision & justification:** The student chose the ref option because “being discussed so much means it's good to use it.”
- **Concepts explained:** A ref is useful here if multiple functional updates before a render must compose; repeating a direct value does not require that behavior.
- **TODO:** The student confirmed callers will use updater functions; implement and synchronize the ref for all snapshot update paths.

## 2026-12-12 — Weather data source

- **Did:** Chose Open-Meteo for city lookup and current-weather data.
- **Options considered:** Open-Meteo, another key-free API, or a local mock; considered key requirements and whether the source supports both lookup and forecast.
- **Decision & justification:** The student chose Open-Meteo because it is key-free and recommended by the task.
- **Concepts explained:** City lookup and weather retrieval are separate request stages.
- **TODO:** Sketch the search flow and its loading, success, and error states before implementation.

## 2026-12-12 — Geocoding match selection

- **Did:** Chose to use the first geocoding result automatically.
- **Options considered:** Select the first match automatically or show multiple matches for user selection; weighed implementation scope and user control.
- **Decision & justification:** The student chose the first match automatically because “we need to finish the task in a week.”
- **Concepts explained:** Geocoding can return multiple locations for the same query.
- **TODO:** Sketch the search effect’s loading, success, error, and stale-request behavior before implementation.

## 2026-12-12 — No geocoding matches

- **Did:** Chose a specific “City not found” error with a retry prompt.
- **Options considered:** Show a specific no-match message, a generic search error, or keep the previous weather visible alongside the message; considered clarity and consistency with the chosen error page.
- **Decision & justification:** The student chose the specific message because it’s simple.
- **Concepts explained:** A no-result response differs from a network or API failure.
- **TODO:** None for no-match behavior.

## 2026-12-12 — Search result data shape

- **Did:** Chose to keep weather data together with the matched location details.
- **Options considered:** Store only the weather fields, or also include the city name, coordinates, and selected units; considered what the result UI and save-location action need.
- **Decision & justification:** The student chose weather plus location details because “all data is safer.”
- **Concepts explained:** Keeping location details with the result lets it supply the data needed to create a saved location.
- **TODO:** None for the search-result data shape.

## 2026-12-12 — Search result type

- **Did:** Chose to reuse `SavedLocation` for successful search results.
- **Options considered:** Reuse `SavedLocation` immediately, or define a separate search-result type and add saved-entry fields later; considered when `id` and `status` should exist.
- **Decision & justification:** The student chose `SavedLocation` because the app is one system, so reusing its data is good.
- **Concepts explained:** Reusing the type means search results have `id` and `status` before they are saved.
- **TODO:** None for the search result type.

## 2026-12-13 — Search failure state ownership

- **Did:** Chose to dispatch search failures into reducer state so the UI can render the error; no code changed.
- **Options considered:** Dispatch the failure into reducer state, or let the search effect own and render a separate error state; considered where the UI reads failure state and how to avoid reporting the same failure twice.
- **Decision & justification:** The student chose dispatch because “we will render when its like that.”
- **Concepts explained:** If dispatch is the single error-reporting path, the request helper should not also throw after dispatching the same failure; the effect may still catch unexpected errors and dispatch them once.
- **TODO:** Align reducer action names and payload shape, then ensure each failure reaches the reducer exactly once.

## 2026-12-13 — Search request state

- **Did:** Chose a submitted-search request object with city, units, and a request identifier to trigger the search effect; no implementation changed.
- **Options considered:** Store one request object with a changing identifier, or maintain separate submitted city/units state and force repeated identical searches to retrigger. Considered separation from editable input state and how identical submissions rerun.
- **Decision & justification:** The student chose the request object because “state is easier to handle using useState.”
- **Concepts explained:** A request identifier distinguishes repeated submissions with identical query values; the effect can watch the submitted request while inputs remain controlled independently.
- **TODO:** Define request object shape and connect form submission to it, then implement the effect with stale-request cleanup.

## 2026-12-13 — Search request identifier type

- **Did:** Chose a unique string as the search request identifier; no implementation changed.
- **Options considered:** A numeric incrementing counter or a unique string; considered creating an identifier at submit time and using it to distinguish repeated requests.
- **Decision & justification:** The student chose a unique string because the submit handler will create it with `crypto.randomUUID()`.
- **Concepts explained:** The identifier represents a search submission, not the city itself; it must differ across submissions even when city and units are identical.
- **TODO:** Define how to create the unique ID in the submit handler and add it to the request object.

## 2026-12-13 — Separate current search state

- **Did:** Chose to keep the current search result, loading status, and error in `useState`, separate from the saved-locations reducer; no implementation changed.
- **Options considered:** Put current-search state in `LocationsState` with dedicated actions, or keep it in separate component state; considered independent search and per-location refetch lifecycles.
- **Decision & justification:** The student chose `useState` because “we talked already about this useState is good enough.” This supersedes the earlier choice to dispatch search failures into the saved-locations reducer.
- **Concepts explained:** Search result/error state and saved-location/refetch state can have separate owners; the search effect can update its local state while the reducer handles the saved collection.
- **TODO:** This choice was superseded on 2026-12-13; follow the later decision to keep search state in the reducer.

## 2026-12-13 — Keep search lifecycle in the reducer

- **Did:** Reversed the earlier separate-`useState` choice and chose to manage the current search lifecycle in the existing reducer; no implementation changed.
- **Options considered:** Keep current search result/loading/error in `useState`, or manage it in the existing saved-locations reducer with search-specific state and actions.
- **Decision & justification:** The student chose the reducer for search too “since we worked on the reducer.”
- **Concepts explained:** Search state should be separate from the saved locations array inside the reducer state, even though both are managed by the same reducer; search request IDs can protect against stale completions.
- **TODO:** Choose the search state shape and action transitions before implementing the reducer integration.

## 2026-12-13 — Nested search state shape

- **Did:** Chose a nested `search` object inside `LocationsState` to group request ID, status, result, and error; no code changed.
- **Options considered:** Put search fields in a nested object, or keep them as separate top-level reducer-state fields; considered how related state updates stay together.
- **Decision & justification:** The student chose the nested object “because those values are related to each other.”
- **Concepts explained:** Grouping the lifecycle fields makes the search state transitions explicit and keeps them distinct from the saved locations collection.
- **TODO:** Decide the search status values and which actions update request ID, result, and error.

## 2026-12-13 — Search lifecycle statuses

- **Did:** Chose `idle | loading | success | error` for the nested search status; no code changed.
- **Options considered:** Use overall lifecycle statuses, or expose separate geocoding and forecast loading stages; considered what progress detail the UI needs to present.
- **Decision & justification:** The student chose `idle | loading | success | error`.
- **Concepts explained:** A single loading state describes the whole search without exposing its internal request stages.
- **TODO:** Decide which search actions and payloads transition these fields, including how a new request clears prior result/error.

## 2026-12-13 — Clear old result on new search

- **Did:** Chose to clear the previous successful search result when a new search starts; no code changed.
- **Options considered:** Keep the prior result visible during loading, or clear it at request start; considered whether old weather could be mistaken for the new query’s result.
- **Decision & justification:** The student chose to clear the result when the new request starts.
- **Concepts explained:** A search-start transition should set the request ID and loading status, clear the old result, and clear the previous error.
- **TODO:** Define search action types and payloads, then implement the typed reducer transitions.

## 2026-12-13 — Search reducer action style

- **Did:** Chose one general search-update action carrying a request ID and fields to update; no code changed.
- **Options considered:** Three explicit start/success/failure actions, or one general update action; considered transition clarity, request-ID handling, and preventing invalid state combinations.
- **Decision & justification:** The student chose one general update action because it “sounds like a smooth solution.”
- **Concepts explained:** A broad partial-update payload is flexible but can allow status/result/error combinations the lifecycle should not produce; the reducer should validate the request ID and preserve invariants.
- **TODO:** Define the exact allowed update payload(s), required fields by status, and stale-request behavior before implementing.

## 2026-12-13 — Strict search update payloads

- **Did:** Chose strict, status-specific payload shapes for the general search-update action; no implementation changed.
- **Options considered:** Allow a flexible partial payload, or require the complete fields appropriate to each search status.
- **Decision & justification:** The student chose strict payloads “because each payload should contain a render change full data to be allowed.”
- **Concepts explained:** Status-specific payloads can require a result for success, an error for failure, and neither for loading/idle, preventing incomplete transitions.
- **TODO:** Specify each status's required fields and whether completion IDs must match the currently active search request.

## 2026-12-13 — Ignore stale search completions

- **Did:** Chose to ignore search success/error updates unless their request ID matches the active search request; no code changed.
- **Options considered:** Apply any completion, or guard completion actions by matching the active request ID.
- **Decision & justification:** The student chose to require matching IDs so older requests cannot overwrite the latest search state.
- **Concepts explained:** The reducer’s active request ID acts as a stale-response guard even when effects also mark outdated work as no longer current.
- **TODO:** Confirm loading action behavior for assigning the active ID and whether an `idle` update is needed.

## 2026-12-13 — Search idle state

- **Did:** Chose `idle` as the initial search state only; no code changed.
- **Options considered:** Allow an action to return search to idle, or use idle only before the first request and transition through loading/success/error afterward.
- **Decision & justification:** The student chose idle only for initial state.
- **Concepts explained:** Since there is no reset-to-idle behavior, the search update action needs only loading, success, and error variants.
- **TODO:** Decide whether loading always sets the active request ID and clears the previous result/error.

## 2026-12-13 — Search loading transition

- **Did:** Chose for a loading update to set the active request ID and clear the previous result and error; no code changed.
- **Options considered:** Start loading while retaining the previous result/error, or assign the new request ID and clear both before requesting; considered clarity and preventing stale display.
- **Decision & justification:** The student chose to always set the new active request ID and clear the prior result/error when loading begins.
- **Concepts explained:** The loading transition establishes which request is authoritative; completion actions compare their IDs against that value.
- **TODO:** Define the exact search result type and implement the typed state/action model.

## 2026-12-14 — Local-storage setter function-value limitation

- **Did:** Accepted that the generic setter interprets function arguments as updater callbacks; no code changed.
- **Options considered:** Keep one React-style setter with updater support, accepting that function-valued data cannot be set directly, or provide separate direct-value and updater methods. Considered the app's required data and the `docs/hooks.md` Custom Hooks guidance.
- **Decision & justification:** The student accepts the limitation if it still supports what the app needs.
- **Concepts explained:** The current caller stores saved-location arrays, not functions; separating the APIs would remove the ambiguity if function values become necessary.
- **TODO:** Verify the app's current storage usage against this limitation.

## 2026-12-14 — Automatic search on input changes

- **Did:** Accepted that changing the city or units starts a search through the `AppShell` effect; no code changed.
- **Options considered:** Start searches as city/units change, or start a search only when the form is submitted. Considered when users expect network requests to begin and how request creation is triggered.
- **Decision & justification:** Declined by student — accepted automatic searching on city/units changes but gave no reason. Justification still owed.
- **Concepts explained:** An effect watching form state runs after those values change; a submit callback is a separate event-driven trigger.
- **TODO:** Confirm whether form submission should also remain as a trigger.

## 2026-12-14 — Use the geocoder's canonical city name

- **Did:** Chose to use the first geocoding result's full city name rather than the abbreviated search text for the displayed/saved location; no source code changed.
- **Options considered:** Keep the user's query as the result name, or carry the geocoder's returned name with the coordinates and weather. Considered avoiding saved names such as `pri` for Pristina.
- **Decision & justification:** The student wants the saved location to use the full city name, not the partial query (for example, `Pristina` rather than `pri`).
- **Concepts explained:** The geocoder result can provide a canonical display name; it needs to travel through `_search` to the result object.
- **TODO:** Update the `_search` result type and both cache/fetch return paths to preserve the geocoder name.

## 2026-12-15 — Refetch request ID format

- **Did:** Chose UUID strings for refetch request IDs; no code changed.
- **Options considered:** Incrementing numeric IDs or generated UUID strings; considered whether IDs need arithmetic or only uniqueness.
- **Decision & justification:** The student chose UUID strings because “we use generated UUIDs” and don’t want `+ 1` or numbers.
- **Concepts explained:** Reducers should be pure; generating a UUID inside the reducer would introduce a side effect.
- **TODO:** Decide whether the click handler or another non-reducer part generates the UUID, and ensure the same ID is used for start and completion actions.

## 2026-12-15 — Refetch UUID generation

- **Did:** Chose the refetch handler to generate the request UUID; no code changed.
- **Options considered:** Generate the UUID in the refetch handler or in a separate request helper; considered where the same ID can be shared by the start and completion actions.
- **Decision & justification:** Declined — chose handler-generated UUIDs but gave no reason. Justification still owed.
- **Concepts explained:** Reducers should stay pure; the same request ID must be stored at start and checked on success/failure.
- **TODO:** Pass the handler-generated ID in `refetch-started`, store it in reducer state, and use it in the row effect’s completion actions.

## 2026-12-15 — SearchPanel test approach

- **Did:** Chose to test that the search controls render and their callbacks fire; no test code changed.
- **Options considered:** Test visible controls and callback behavior, or test controlled-state updates through a stateful harness. For interactions, use `fireEvent` or `userEvent`.
- **Decision & justification:** I’ll test visible controls and callback behavior, and keep `fireEvent` because I already started with it.
- **Concepts explained:** Tests can focus on the component’s visible behavior and whether user interactions invoke its callbacks.
- **TODO:** Correct the test to use Vitest mocks and match the rendered labels.

## 2026-12-15 — AppShell render test

- **Did:** Chose a basic render test for `AppShell`; no test code changed.
- **Options considered:** Test visible dashboard rendering or test search submission and its request callback.
- **Decision & justification:** I’ll test that `AppShell` renders because I want to start building coverage.
- **Concepts explained:** A render test checks user-visible output; it does not verify submission behavior.
- **TODO:** Write the render test with valid props and assert the dashboard heading.

## 2026-12-15 — App form interaction test

- **Did:** Chose to test changing the city and units through the `App` form.
- **Options considered:** Test initial render, form interaction, or the full search flow with mocked network requests.
- **Decision & justification:** I chose form interaction because that’s functionality.
- **Concepts explained:** A focused interaction test checks that controlled form values respond to user input.

## 2026-12-15 — Repair broad unit tests

- **Did:** Chose to repair the existing broad reducer and local-storage hook tests rather than simplify them; no test code changed yet.
- **Options considered:** Repair existing cases or replace them with narrower tests against supported public behavior. Considered retaining test coverage versus improving maintainability incrementally; reading: `docs/README.md` → Testing strategy.
- **Decision & justification:** Declined — chose to repair the current broad tests but gave no reason. Justification still owed.
- **Concepts explained:** TypeScript test fixtures and mocks must match the real action/type signatures; tests should exercise actual exported APIs.
- **TODO:** Fix the test imports/types and `App.tsx` refetch callback signature; rerun the build and tests.

## 2026-12-15 — Broad test repair completed

- **Did:** Repaired reducer test fixtures and expected transitions, isolated localStorage tests and corrected retry setup; updated reducer error transitions so errors are scoped to the matching location. Added `ł` normalization for the existing name-normalization case. Validation: `pnpm build` passed and `pnpm test` passed (62 tests).
- **Options considered:** Retain and repair the broad tests or replace them with narrower tests of supported behavior; retained them to preserve their existing reducer and hook coverage. Reading: `docs/README.md` → Testing strategy.
- **Decision & justification:** Declined — chose to repair the current broad tests but gave no reason. Justification still owed.
- **Concepts explained:** Discriminated action types keep fixtures aligned with reducer APIs; retry tests need a valid persisted value before expecting recovery; test storage must be isolated between cases.
- **TODO:** The rationale for repairing the broad tests is still owed.
- **TODO:** Write the interaction test using the project’s chosen event helper.

## 2026-12-15 — Note

- **Note:** The standalone App interaction-test TODO was present below the repair entry and was retained without alteration.

## 2026-12-15 — Note

- **Note:** Student selected the Error Boundary slice and indicated the agent should do the work; redirected to the boundary design decision before implementation.

## 2026-12-15 — Error Boundary placement

- **Did:** Chose to isolate the error triggered by the test-trigger button; no implementation yet.
- **Options considered:** Place the boundary around the whole dashboard or around a smaller subtree; considered which errors the boundary should isolate. Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** The student chose to isolate the test-trigger button's error.
- **Concepts explained:** Error Boundaries catch render errors in their child subtree.
- **TODO:** Decide fallback recovery behavior and how the trigger causes a child render error.

## 2026-12-15 — Error Boundary fallback and logging

- **Did:** Chose to follow the task's requirements for a fallback UI and logging the triggered error; no implementation yet.
- **Options considered:** Select fallback/logging behavior; the student chose to follow the explicit requirements in `docs/TASK.md` → Feature 7.
- **Decision & justification:** The student chose the task-defined fallback and error logging.
- **Concepts explained:** The task requires a fallback UI, a test-trigger button, and logging the error; it does not prescribe the exact fallback copy or recovery control.
- **TODO:** Decide how the test-trigger control should cause a child render error.

## 2026-12-15 — Error Boundary recovery

- **Did:** Chose a reset/retry button in the fallback; no implementation yet.
- **Options considered:** Provide a reset/retry button or instruct the user to reload the page; considered how to recover from the test error. Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** The student chose a reset/retry button.
- **Concepts explained:** A reset control can clear the boundary's error state so its children render again.
- **TODO:** Decide how the test-trigger control causes a child render error.

## 2026-12-15 — Error Boundary test trigger

- **Did:** Chose for the test-trigger button to toggle its child into a throwing render state; no implementation yet.
- **Options considered:** Throw immediately from the test-trigger event or toggle child state so the error is thrown during render; considered that Error Boundaries catch render errors, not event-handler errors. Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** The student chose a child throwing render state because that is the kind of error a component Error Boundary handles.
- **Concepts explained:** Error Boundary capture requires the exception to occur while rendering a descendant.
- **TODO:** Next, plan the boundary test cases and write the boundary component.

## 2026-12-15 — Error Boundary test strategy

- **Did:** Chose tests that verify behavior visible to users.
- **Options considered:** Assert visible fallback/recovery behavior or inspect boundary state/lifecycle; considered which proves the feature works from the user's perspective. Reading: `docs/README.md` → Testing strategy and Error Boundary.
- **Decision & justification:** Declined — chose user-visible behavior but gave no reason. Justification still owed.
- **Concepts explained:** Behavior-focused tests assert rendered output and user interactions rather than implementation details.
- **TODO:** Student justification still owed.

## 2026-12-15 — Error Boundary behavior and test

- **Did:** Added an Error Boundary around the dedicated test-trigger subtree, a fallback with a retry button, explicit error logging, a trigger that throws during child rendering, and an RTL interaction test for fallback and recovery. Full suite: 63 tests passed; build passed; changed files formatted. Focused lint passed with one existing AppShell length warning. Coverage now measures 57.23% statements, 48.06% branches, 72.22% functions, and 59.32% lines, still below the task thresholds.
- **Options considered:** Keep the boundary around the test-trigger subtree rather than the whole dashboard; follow Feature 7 for fallback/logging; reset via a button; trigger a descendant render error; assert user-visible behavior. Reading: `docs/TASK.md` → Feature 7 and `docs/README.md` → Error Boundary / Testing strategy.
- **Decision & justification:** Student selected each behavior; justification is still owed for choices recorded as declined in the preceding entries.
- **Concepts explained:** Error Boundaries catch errors from rendering descendants, not event callbacks; resetting the boundary allows the test child to render again.
- **TODO:** Student justifications remain owed; consider expanding coverage to the application's fetch and persistence flows.

## 2026-12-15 — Reducer branch coverage

- **Did:** Added tests for search loading, matching success/error updates, and ignoring stale search results/errors. All 67 tests pass and the build succeeds. Reducer-file coverage is now 87.69% statements, 79.16% branches, 95% functions, and 88.7% lines. Global coverage is 59.74% statements, 51.07% branches, 72.22% functions, and 62.03% lines; the task's 80% statement/line thresholds remain unmet.
- **Options considered:** Add reducer branch tests, hook edge-case tests, or search-flow integration tests; considered uncovered coverage and whether to extend the existing unit-test style. Reading: `docs/README.md` → Testing strategy.
- **Decision & justification:** The student chose reducer branches because there are more branches to cover.
- **Concepts explained:** Reducer tests can cover state transitions directly without rendering components or making network requests.
- **TODO:** Add tests for remaining reducer paths if useful, then target the uncovered hook/App code to improve global coverage.

## 2026-12-15 — Search flow tests

- **Did:** Chose search-flow tests as the next coverage slice, before hook edge cases.
- **Options considered:** Test reducer branches, hook edge cases, or the search flow with mocked network requests; considered the existing unit-test style, user-visible behavior, and which complex path to address first. Reading: `docs/README.md` → Testing strategy.
- **Decision & justification:** The student chose the search flow because it makes sense to cover before the trickier hook edge cases.
- **Concepts explained:** Search-flow tests should mock external requests and assert visible loading, success, and error behavior.
- **TODO:** Add search-flow tests and measure global coverage.

## 2026-12-15 — Search flow tests completed

- **Did:** Added mocked integration tests for search loading followed by weather success, and a geocoding failure surfaced as readable UI. `pnpm build` passed; all 69 tests passed; the new test file passes Oxfmt. Global coverage is now 76.72% statements, 67.38% branches, 81.94% functions, and 80% lines. Coverage still misses the task's 80% statement target (the task's below-80/at-least-70 band applies a -10 penalty).
- **Options considered:** Exercise a user-visible success/loading path and a request failure path with mocked `fetch`; keep network calls out of tests per Feature 8.
- **Decision & justification:** The student chose the search flow before hook edge cases because it makes sense to cover first.
- **Concepts explained:** A deferred mocked geocoding response keeps the loading UI visible long enough to assert, then resolving it lets the test verify the eventual forecast UI.
- **TODO:** Cover the remaining statement gap; then proceed to the chosen hook edge cases.

## 2026-12-15 — Hook key-change and cleanup tests

- **Did:** Chose hook tests for changing the storage key and cleaning up its storage event listener.
- **Options considered:** Test cross-tab storage events, storage write/serialization failures, or key changes and listener cleanup; considered user impact, current coverage, and the size of the hook's effect logic. Reading: `docs/hooks.md` → Custom Hooks and Basic Hooks (`useEffect`).
- **Decision & justification:** The student chose key changes and cleanup because that is the majority of the hook's body.
- **Concepts explained:** Effects tied to a storage key must reload the corresponding value and remove listeners when their dependencies change or the hook unmounts.
- **TODO:** Add focused key-change and listener-cleanup tests, then measure coverage.

## 2026-12-15 — Hook key-change and cleanup tests completed

- **Did:** Added tests verifying a changed key reloads its stored value, the old storage listener is removed on key change, and the active listener is removed on unmount. Full suite: 71 tests passed; build passed; test file formatted. Global coverage remains 76.72% statements, 67.38% branches, 81.94% functions, and 80% lines; these tests strengthen behavior checks but did not increase measured coverage because the exercised hook statements were already covered.
- **Options considered:** Test cross-tab storage events, write/serialization failures, or key changes and listener cleanup; the student chose the key and cleanup behavior.
- **Decision & justification:** The student chose key changes and cleanup because that is the majority of the hook's body.
- **Concepts explained:** Changing an effect dependency cleans up the old listener before installing the listener for the new key; unmount also runs the cleanup.
- **TODO:** To raise coverage, select additional untested branches such as storage event filtering/error handling, then recheck the 80% statement requirement.

## 2026-12-15 — Cross-tab storage event tests

- **Did:** Chose to verify the hook's cross-tab storage event behavior.
- **Options considered:** Test filtering unrelated storage events, applying matching-key updates/removals, or invalid external data; considered correctness of cross-tab synchronization and untested hook branches. Reading: `docs/hooks.md` → Custom Hooks and Basic Hooks (`useEffect`).
- **Decision & justification:** The student chose cross-tab storage event tests to make sure that behavior works correctly.
- **Concepts explained:** Storage events are delivered to other tabs; a matching event should update hook state, while unrelated storage areas/keys should be ignored.
- **TODO:** Add focused storage-event tests and measure the coverage change.

## 2026-12-15 — Cross-tab storage tests completed

- **Did:** Added tests for matching-key cross-tab updates, ignoring unrelated keys and sessionStorage events, restoring the initial value on key removal, and retaining the current value while surfacing invalid incoming data. All 75 tests pass; build passes; hook test formatting passes. Coverage now clears the task thresholds: 80.5% statements, 70.81% branches, 84.72% functions, and 83.38% lines.
- **Options considered:** Exercise valid updates, filtering, removals, and invalid data through dispatched `StorageEvent`s; these cases verify the cross-tab synchronization behavior selected by the student.
- **Decision & justification:** The student chose cross-tab storage event tests to make sure that behavior works correctly.
- **Concepts explained:** Storage events carry the changed storage area, key, and new value; a null key represents a clear operation and a null new value represents key removal.
- **TODO:** None for cross-tab synchronization tests.
