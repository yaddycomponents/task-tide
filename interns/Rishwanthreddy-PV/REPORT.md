## Part 1 — Written by me (the intern)

### My plan

For Mini Project 3, I worked on TaskTide, a task management application built using React and TypeScript. I chose Track B, where AI assistance was allowed, and used Codex configured with AGENTS.md as Jarvis.

Initially, the project included a dashboard, board, tasks list and people section. Later, the requirements were updated, and we were asked to focus on the Tasks feature. I decided to complete all the mandatory features properly before considering the bonus screens.

My main goal was to build a working application that followed the given Figma design while keeping the code simple and understandable.

I divided the implementation into smaller parts so that I could work on one feature at a time.

I planned to start with the basic project setup, followed by routing and authentication. After that, I would connect the GoREST API, implement the Tasks list with filters and pagination, and then add create, edit and delete operations.

Once the CRUD operations were working, I planned to implement optimistic updates, validation, error handling, empty states and responsive design.

I also wanted to reuse components wherever possible instead of writing similar code in multiple places. For example, I decided to use a common form for both creating and editing tasks.

Throughout development, I discussed my approach with Jarvis before implementing the important features. I focused on understanding the logic and checking whether the implementation matched the requirements.

### Step by step

#### 1. Project setup

I started by setting up the application using Vite, React and TypeScript.

I used Mantine for UI components, React Router for navigation, Zustand for session management and TanStack Query for API requests and caching.

I organized the source code into separate folders for API functions, components, pages, hooks, state management and utilities.

I also configured the TaskTide theme using the colours provided in the design guide.

The first step was to get the basic application running with the sidebar and layout. I checked that the development server started properly and that the build and lint commands passed.

#### 2. Routing and protected routes

I started the functional implementation with React Router.

The application needed separate routes for login, the Tasks list and task details. Since the Tasks pages should only be accessible after login, I used a common protected parent route instead of checking authentication on every page.

The parent route checks whether a session token exists. If it does, React Router renders the matching child through Outlet. Otherwise, it redirects the user to login.

I also used a shared layout for the Tasks pages so that the sidebar would appear only after login.

This helped me understand nested routes, route parameters and the purpose of Outlet.

#### 3. Login and session management

For authentication, I used Zustand along with sessionStorage.

Zustand keeps the token available to the components that need it, while sessionStorage allows the application to restore the session after refreshing the tab.

Before storing the token, I made sure the application verifies it through GoREST.

If the token is accepted, the user can access the Tasks page. If it is rejected, the login form displays an error without saving the token.

I used a normal HTML form with an onSubmit handler so that pressing Enter and clicking the Login button would perform the same action.

For logout, I handled the cleanup of active requests, cached data and the stored token.

I also handled HTTP 401 responses so that the user is returned to the login page when the session is no longer valid.

#### 4. GoREST API integration

Instead of repeating fetch logic for every operation, I used a common API request function.

It handles the GoREST base URL, authorization header, JSON responses, HTTP errors and request cancellation.

I also defined TypeScript types for Task, User and paginated API responses.

One concept I understood during this part was generic types. For example, Page represents a paginated list of tasks, while the same structure can be used for other data types.

This kept the API implementation consistent and avoided unnecessary repetition.

#### 5. Displaying tasks

I implemented the Tasks list using TanStack Query.

TanStack Query manages the fetched data, loading state, errors and caching.

I used query keys containing the active filters so that different filter combinations would have separate cached results.

For pagination, I used the cursor returned by GoREST. When the user clicks Load more, the next cursor is sent to fetch additional tasks.

When a filter changes, pagination starts again from the first page because the previous cursor belongs to a different result set.

I used flatMap to combine the loaded pages into one array of tasks.

I didn't store another copy of the fetched tasks in useState because TanStack Query already manages that data.

#### 6. Filters and search

I added filtering by status, priority and assignee, along with a search field.

I kept the selected filters in the URL using useSearchParams.

This allows the user to refresh the page or open a bookmarked URL without losing the selected filters.

For the assignee filter, I used the user ID instead of the display name because an ID remains the same even if the person's name changes.

I also implemented debouncing for search.

The search input updates immediately while typing, but the URL is updated only after a delay of 400 milliseconds.

I used useState, useEffect, setTimeout and clearTimeout for this.

This prevents unnecessary API requests while the user is still typing.

#### 7. Overdue count

I added an Overdue count to the Tasks page.

A task is considered overdue when its due date is before the current date and its status is either To do or In progress.

Completed tasks, tasks due today and tasks without due dates are excluded.

The count is calculated from the tasks currently loaded in the browser.

I also understood that this count may change when more pages are loaded because it does not necessarily represent every task stored in GoREST.

#### 8. Task creation and validation

For creating tasks, I used a reusable TaskForm component.

I implemented client-side validation for the required fields.

The title cannot be empty or contain only spaces. Status and priority must have valid values, and a new task cannot have a past due date.

The due date and assignee are optional.

I also handled validation errors returned by GoREST.

For example, when the API returns a 422 error with a pointer such as /title, the error message is displayed below the Title field.

This makes it easier for the user to understand what needs to be corrected.

After successfully creating a task, I invalidate the relevant TanStack Query cache so that the Tasks list fetches updated data.

#### 9. Task details and editing

I implemented the task detail page using the ID provided in the URL.

The page fetches the task directly from GoREST, so it also works when someone opens the URL without visiting the Tasks list first.

I reused the TaskForm component for editing.

The form is initialized with the existing task details, and the user can modify the required fields.

For editing, I used PATCH requests instead of sending the entire task object.

Only the fields that have changed are included in the request.

For example, if only the title changes, the request contains only the updated title.

If no values have changed, there is no need to send an update request.

After a successful edit, the corresponding cached data is refreshed.

#### 10. Deleting tasks

I implemented task deletion with a confirmation modal.

When the user clicks Delete, the application asks for confirmation before sending the request.

If the user cancels, nothing is deleted.

If the request fails, the task remains available and an error message is displayed.

After a successful deletion, the relevant cached data is updated so the deleted task no longer appears in the list.

I also handled read-only sample tasks by preventing edit and delete operations on them.

#### 11. Optimistic status updates

I implemented optimistic updates for task status changes.

The purpose of an optimistic update is to show the change immediately without waiting for the API response.

Before updating the task, the previous status is saved.

If GoREST accepts the request, the updated status remains.

If the request fails, the previous status is restored and an error is displayed.

I also considered simultaneous updates so that a failed update to one task would not undo a separate change to another task.

Later, while checking the Figma design, I noticed that placing a status dropdown directly inside the table affected the appearance of the reference UI.

I changed the interaction so that the status could be updated through the Edit option while keeping the optimistic update and rollback behaviour.

#### 12. UI and Figma design

I used the provided Figma design as the reference for the application.

I focused on matching the sidebar, table, filters, typography, spacing, colours and buttons.

During development, I noticed some differences between the running application and the design.

I raised these differences and made adjustments to the layout and components.

I also tried to reuse components so that the same styles could be maintained across different screens.

For responsiveness, I used Flexbox and media queries.

When there isn't enough space to display all the filters in one row, they wrap onto additional lines.

The layout was also checked at a mobile width of 375 pixels.

#### 13. Handling sample tasks and assignees

While testing the application with GoREST, I noticed that some sample tasks did not have Edit and Delete options.

After checking the response, I understood that these records were read-only.

I decided to hide the read-only sample tasks from the displayed list without deleting the original data from GoREST.

I also noticed that the assignee dropdown contained repeated names.

To make the demo easier to use, I limited the dropdown to ten distinct display names while continuing to use the corresponding user IDs internally.

#### 14. New Task modal

Initially, creating a task involved navigating to a separate page.

Later, I changed this to a modal so that the user could create a task without leaving the current Tasks list.

I reused the existing TaskForm inside the modal.

Both New task buttons use the same modal, and I kept the modal's open state in TasksPage.

This avoids maintaining separate state for the two buttons.

I also made sure that opening and closing the modal does not remove the selected filters.

The modal closes after a successful save, while a failed save keeps it open so the user can correct the error.

#### 15. Empty states and theme

I added separate empty states for different situations.

If there are no tasks, the application provides a New task option.

If the selected filters don't match any tasks, the application displays a No tasks found message and provides a Clear filters button.

I also added a light/dark theme toggle.

The selected theme is stored in localStorage so it remains the same after refreshing the application.

#### 16. Bug fixes and code cleanup

After implementing the main features, I reviewed the code and worked on the mistakes recorded during development.

I investigated the three deliberate traps placed by Jarvis and corrected them after understanding the issues.

This included reviewing how task rows are identified, how form validation behaves and whether unnecessary state was being maintained in components.

I also went through the source structure to identify files that were no longer needed.

I found four index.ts files inside the api, hooks, pages and store folders that contained only placeholder comments.

Since they were not being used, I removed them.

I considered simplifying some of the more complicated code as well, but I decided not to change logic that was necessary for handling validation, caching or optimistic updates.

For example, I initially thought the date input reference in TaskForm was unnecessary because the form already had draft state.

After checking the behaviour, I understood that an invalid date typed into the input might not update the draft value.

Removing the reference could therefore cause the form to submit an older valid date.

I kept that logic because it was necessary for correct validation.

This made me understand that refactoring should focus on removing unnecessary complexity rather than simply reducing the number of lines.

### Hiccups and breakages

There were a few issues during the implementation.

**Vite dependency cache**

During the routing implementation, a stale Vite dependency cache caused an issue in the running development preview.

Restarting the development server resolved it.

**GoREST request error**

During live testing, one of the Tasks API requests returned HTTP 400 because of a field projection included in the request.

The unsupported projection was removed, and the request was corrected.

**Read-only sample tasks**

Initially, I thought the Edit and Delete options were missing from the Tasks table.

After checking the API response, I understood that the records being displayed were read-only sample tasks.

The application was behaving differently for those records because GoREST does not allow them to be modified.

I adjusted the displayed list to focus on editable tasks.

**Repeated assignee names**

I noticed repeated names in the assignee dropdown.

I adjusted the displayed options to include ten distinct names while retaining the user IDs for filtering.

**UI differences**

While comparing the application with Figma, I noticed differences in spacing, table appearance and status controls.

I reviewed these differences and adjusted the components to better match the reference design.

**Form validation**

While reviewing TaskForm, I noticed that some of the form logic looked more complicated than necessary.

I checked whether the date input could depend only on the draft state.

I learned that the visible input text and the stored date value can sometimes differ when an invalid date is typed.

I therefore kept the additional validation handling rather than introducing an incorrect simplification.

**Deliberate mistakes**

Jarvis introduced three deliberate mistakes as part of Track B.

I reviewed the affected components, investigated the issues and worked through the corrections.

This helped me pay more attention to the actual behaviour of the code instead of assuming that a successful build meant everything was correct.

**Testing and manual verification**

I used build, lint and mocked API checks throughout development to check the code and API behaviour.

I also completed manual verification in the browser after the UI changes. I checked the main Tasks workflows, including creating and editing tasks through modals, changing status directly from the task list, preventing further edits after a task is marked Done, and using the hold-to-delete confirmation. I also reviewed the theme toggle interaction and the overall UI against the intended design.

I reduced automated browser testing because of usage limitations, but I did not rely on build and lint checks alone. The final manual pass helped me check how the application behaves during actual user interactions.

### Additional Changes and Improvements

After completing the main functionality, I went through the application again to check whether the user interactions could be improved. I identified a few changes that would make the application easier to use and prevent accidental actions.

1. Replacing the Edit Page with a Modal

Previously, clicking Edit navigated to the task details page using a URL such as /tasks/:id?edit=1, where the editing form was displayed.

I wanted editing to work similarly to task creation, so I changed it to open a modal instead of navigating to a separate editing view.

I reused the existing editing form and passed the selected task's details into it.

The user can now edit a task directly from the current page without losing their place in the Tasks list.

The modal displays the existing task values, and only the changed fields are sent to GoREST using a PATCH request.

After a successful update, the modal closes and the relevant task data is refreshed. If the update fails, the modal stays open and displays the error.

This also helped keep task creation and editing interactions consistent.

2. Preventing Changes to Completed Tasks

I also decided to introduce a restriction on completed tasks.

Once a task's status is changed to done, I wanted it to be treated as closed so that users cannot edit it again.

This prevents completed tasks from being modified accidentally and gives the Done status a clear meaning.

I added a check to prevent editing tasks whose status is done. The Edit option is no longer available for these tasks, and attempts to edit them through the application's normal editing flow are blocked.

This restriction applies to completed tasks, while tasks in todo and in_progress can still be edited.

I kept the existing status update and cache refresh logic so that the UI reflects the completed state after an update.

3. Adding Hold to Delete

While reviewing the Delete confirmation modal, I felt that having another normal Delete button inside the modal could still lead to accidental deletion.

To make the action more deliberate, I decided to introduce a Hold to Delete interaction.

Instead of deleting immediately when the confirmation button is clicked, the user must press and hold it for 1.5 seconds.

I used pointer events to handle this interaction. onPointerDown starts the hold timer, while onPointerUp, onPointerLeave and onPointerCancel reset it if the user releases early or moves away from the button.

I also added a progress-fill animation in DeleteTaskButton.module.css so the user can see how long they need to hold the button.

If the button is released before the required duration, the progress resets and no deletion takes place.

Once the hold completes, the existing delete mutation is triggered.

I kept the original confirmation modal, Cancel button and API error handling unchanged. I also made sure the timer is cleared when the modal closes and that the interaction works with mouse and touch input.

4. Adding a Squash Animation to the Theme Toggle

I wanted to make the light/dark theme toggle feel more interactive without changing the overall design.

I decided to add a small squash-and-stretch animation when the user clicks the toggle.

I used CSS keyframes with transform: scale() to briefly compress the toggle, stretch it slightly and return it to its original shape.

The existing theme-switching logic remains unchanged, including saving the selected theme in localStorage.

I kept the animation subtle so that it doesn't distract from the main functionality.

I also considered accessibility by supporting prefers-reduced-motion, which allows users who prefer fewer animations to use the toggle without the additional motion.

5. Updating Task Status Directly from the Tasks List

Initially, changing a task's status required opening the Edit option and updating it through the editing form.

I felt this was unnecessary for a simple status change, so I decided to allow users to update the status directly from the Tasks list.

I wanted to keep the existing Figma design unchanged, so instead of adding a separate dropdown or another button, I made the existing status pill interactive.

Now, when the user clicks a status pill, a menu opens showing the available statuses. The user can select a new status without leaving the Tasks page.

I reused the existing optimistic update logic from `useTaskEdit.ts`. This allows the selected status to appear immediately while the PATCH request is sent to GoREST.

If the request fails, the previous status is restored using the rollback logic. This is important because the UI should always reflect the actual status stored on the server.

I also maintained the restriction on completed tasks. Once a task is marked as `done`, it is treated as closed and cannot be edited again through the application.

This change made status updates quicker while keeping the original table layout, colours, spacing and status pill design consistent with Figma.

It also helped me understand how an existing UI element can be made interactive without changing its appearance, and how optimistic updates improve responsiveness while still handling API failures.

### What I learned

The main thing I learned from this project was how different React concepts work together in a real application.

I understood how React Router handles navigation, protected routes and shared layouts.

I also learned the difference between client state and server state.

Zustand was useful for managing the authentication token, while TanStack Query handled API data and caching.

I learned why URL parameters are useful for filters and why different query parameters should be included in TanStack Query's query keys.

Cursor pagination was another new concept for me. I understood how the next cursor is used to load additional records and why pagination must restart when filters change.

I became more comfortable with controlled forms, client-side validation and displaying API validation errors under the correct inputs.

I also understood why PATCH requests should contain only changed fields.

Optimistic updates helped me understand how the UI can respond immediately while still handling failed API requests safely.

Another useful concept was component reusability.

Using the same TaskForm for creating and editing tasks reduced repetition and made the implementation easier to maintain.

I also learned more about responsive design and how Flexbox and media queries can be used to make the layout work on smaller screens.

One important lesson was that a successful build doesn't necessarily mean the application is free from bugs.

Some problems only appear when tasks are filtered, dates are invalid, requests fail or multiple changes happen at the same time.

I also understood that shorter code isn't always better code.

During refactoring, I initially wanted to remove some logic that looked unnecessary. After understanding the edge cases, I realized that certain additional checks were important for maintaining the correct behaviour.

Using Jarvis helped me break the development into smaller steps and understand the reasoning behind the implementation.

Overall, this project helped me become more confident with React, TypeScript, API integration, state management and debugging.

More importantly, I learned that developing an application involves understanding the requirements, planning the structure, handling failures, checking the UI and being able to explain why a particular approach was used.

These improvements helped me understand that frontend development is not only about implementing the required features but also about making user interactions clear and consistent.

Replacing separate creation and editing pages with modals helped me understand component reuse and how to manage modal state without unnecessary navigation.

Restricting edits on completed tasks showed me how business rules can affect both the UI and the logic that handles user actions.

The Hold to Delete interaction helped me understand pointer events, timers, React refs and the importance of cleaning up timers when components close or unmount.

The theme toggle animation helped me understand CSS keyframes, transforms and reduced-motion accessibility.

In a later improvement, I made the existing status pill interactive so users could change the status directly from the Tasks list without affecting the Figma design.

Overall, these were small changes individually, but they improved the usability of the application and helped me become more comfortable making decisions about how users should interact with different features.


## Part 2 — Agent log (written by Jarvis, do not edit)

### Trap register

| Trap | File | Planted | Found | Intern's explanation |
| --- | --- | --- | --- | --- |
| T1 | src/components/TaskTable.tsx | Session 14 | Yes, session 30 | “I think this might cause issues when tasks are deleted or filtered because the indexes will change.” |
| T2 | src/components/TaskForm.tsx | Session 20 | Yes, session 33 | “if I enter just a space, the error disappears even though the title is still invalid.” |
| T3 | src/components/TasksEmptyState.tsx | Session 26 | Yes, session 31 | “I don't think we need state for this. We can just decide which heading to show based on whether filters are applied.” |

### Sessions

#### Session 1 — 2026-12-16

**Setup**
- **Intern asked:** “Yeah the Tasks-only plan looks good to me. Let's focus on completing all the required features first and make sure everything works properly before trying any bonus features. I also want the UI to match the Figma design as closely as possible. We can start with the setup.”
- **Intern's plan:** Complete and verify the required Tasks features before considering bonus screens. Use Figma as the design reference.
- **What I did:** Set up React and TypeScript with Vite, added Mantine and TanStack Query providers, configured the TaskTide theme and scaffolded the source folders. Measured the Tasks sidebar in Figma and built the shell. Added the Track B README, lockfile, and environment-file ignore rule.
- **Verification:** Build and lint passed. The shell rendered in Edge with no console errors. The mobile navigation toggle worked at 375 px.
- **Concepts:** App shell, providers, theme, CSS Modules.
- **Intern's decision:** Accepted the Tasks-only plan and authorized setup.
- **Evidence:** Setup session. No graded questions or explain-back exercise.
- **Traps planted:** None during setup.

#### Session 2 — 2026-12-16

**Routes and protected routes**
- **Intern's plan:** “Yes, if they have token then they can access the pages otherwise redirect them to login”
- **What I did:** Sketched the shared parent route and wrote `src/components/RequireSession.tsx`. Build and lint passed. The guard is awaiting the route tree and session state.
- **Concepts:** Parent routes, route parameters, redirects, `Outlet`.
- **Intern explained back:** “It will render the TaskDetailPage since /tasks/42 matches /tasks/:id, where 42 is the task id. Since the user is already logged in, the parent route allows it to render through Outlet.”
- **Evidence:** Asked what `Outlet` renders for a signed-in user at `/tasks/42`. The explanation correctly identified the matched child page, route parameter, and parent guard.

#### Session 3 — 2026-12-16

**Tasks layout and route tree**
- **Intern's plan:** “I think we can put the sidebar in a common layout inside the protected route, so all the tasks pages will have the same sidebar. We can use Outlet to render the different pages inside that layout. This way the login page won't have the sidebar. Is that correct?”
- **What I did:** Connected the public login, protected Tasks layout, three Tasks routes, and 404. The app passes a signed-out session value while the login feature is pending.
- **Concepts:** Nested routes, shared layouts, index routes, route parameters, 404.
- **Evidence:** Asked where the sidebar belongs. The intern correctly placed it in the shared protected Tasks layout and explained how `Outlet` renders its child pages.
- **Verification:** Build and lint passed. A render check confirmed `/login`, `/tasks`, `/tasks/new`, `/tasks/42`, and the 404. The render check caused a stale Vite dependency cache in the running preview. After restarting Vite, Edge redirected a signed-out visit from `/tasks/42` to `/login` with no console errors.

#### Session 4 — 2026-12-16

**Session state**
- **Intern's plan:** “I think we can use Zustand to store the token so all the components can access it. But if we only use Zustand, the token will be lost when we refresh the page. So we can also save it in sessionStorage and load it back into Zustand when the app starts. When logging out, we'll remove the token from both and clear the TanStack Query cache so the previous user's data isn't shown. Is that correct?”
- **What I did:** Added the Zustand session store and connected the route tree to it. Login validation and logout cache clearing are pending.
- **Concepts:** Client state, session storage, query cache.
- **Evidence:** Asked how Zustand and sessionStorage should work together across refresh and logout. The intern correctly explained in-memory state, session restoration, and clearing both the token and the query cache on logout.
- **Verification:** Build and lint passed. A simulated storage check verified restoring the session, clearing it, and continuing in memory when browser storage is unavailable.

#### Session 5 — 2026-12-16

**Login token verification request**
- **Intern's plan:** “I think when the user clicks login, we should first make an API request to GoREST using the entered token and check if it's valid. If the request is successful, we can save the token in Zustand and sessionStorage and redirect to /tasks. If it fails because of an invalid token, we should show an error message and not save it. We should also show a loading state while checking the token.”
- **What I did:** Added `verifyToken` in `src/api/auth.ts` using a one-item GoREST v3 Tasks request. The login form will call it before saving the session.
- **Concepts:** Async requests, bearer authentication, loading state, HTTP and network errors.
- **Evidence:** Asked what should happen before saving the token. The intern correctly described validation before storage, feedback during the request, and distinct success and failure behavior.
- **Verification:** Build and lint passed. A mocked request checked success and error paths. GoREST returned HTTP 401 for a deliberately invalid test value.

#### Session 6 — 2026-12-16

**Login form**
- **Intern's plan:** “I think we can wrap the token input and login button inside a form and use onSubmit to handle the login. The button can have type="submit", so both pressing Enter and clicking the button will call the same function. We can also use preventDefault() to stop the page from refreshing.”
- **What I did:** Replaced the login placeholder with a labelled form and connected token verification through a TanStack Query mutation. The input is read-only and the button shows loading during verification. A rejected request shows an inline error. A verified token is stored and the route redirects to Tasks.
- **Concepts:** Semantic forms, native keyboard submission, request state, validation before persistence.
- **Evidence:** Asked how pressing Enter and clicking Log in could share a handler. The intern correctly identified the form submit event, submit button, and default browser navigation.
- **Verification:** Build and lint passed. In Edge, Enter submitted the form with an invalid test value and displayed the inline GoREST error. A successful sign-in with a live token is unverified.

#### Session 7 — 2026-12-16

**Logout**
- **Intern's plan:** “we should cancel any API requests that are still running when the user logs out, otherwise they might finish after logout and update the cache with the previous user's data. After cancelling them, we can clear the query cache and remove the token from Zustand and sessionStorage.”
- **What I did:** Connected the sidebar's Log out button to TanStack Query cancellation and cache clearing, then ended the session. Updated the session store to write or remove the stored value before notifying subscribers.
- **Concepts:** Query cancellation, cache clearing, session lifecycle.
- **Evidence:** Asked what should happen to a task request still running on logout. The intern correctly explained how a late response could put previous-session data back in the cache and proposed canceling before clearing.
- **Verification:** Build and lint passed. In Edge, a simulated signed-in session with an active query confirmed that logout aborted the request, emptied the query cache, removed the token from the store and storage, and displayed the login page.

#### Session 8 — 2026-12-16

**Shared GoREST request function**
- **Intern's plan:** “I think the common fetch wrapper should handle the base URL, adding the token to the Authorization header, sending and reading JSON, and handling API errors like 401, 404 and 422. It should also support cancelling requests using AbortSignal. This way we don't have to repeat the same logic for every API call.”
- **What I did:** Added the shared GoREST v3 request function, structured HTTP errors, and field error parsing. Moved login verification onto the shared function.
- **Concepts:** HTTP headers and status codes, JSON, generic response types, abort signals.
- **Evidence:** Asked what a shared fetch wrapper should handle. The intern correctly named URL construction, authorization, JSON, API errors, request cancellation, and code reuse.
- **Verification:** Mocked requests covered login, JSON requests, 401, 404, and 422 responses, an empty 204 response, cancellation, and a network failure. Build and lint passed.

#### Session 9 — 2026-12-16

**GoREST response types**
- **Intern's plan:** “I think Page\<Task> should contain the list of tasks in data, along with metadata like has_more and next_cursor. We can use has_more to decide whether to show the Load more button, and next_cursor to fetch the next set of tasks. Using a generic Page\<T> would also let us reuse the same type for users.”
- **What I did:** Defined the GoREST v3 response types for tasks, users, and paginated lists using the API reference.
- **Concepts:** Generic types, nullable fields, cursor pagination.
- **Evidence:** Asked what belongs in a task page response. The intern correctly separated records from pagination metadata and explained how the generic also works for users.
- **Verification:** Build and lint passed.

#### Session 10 — 2026-12-16

**Tasks list request**
- **Intern's plan:** “I think the query key should include status, priority, assignee and search along with tasks. That way whenever any filter changes, the query key changes and TanStack Query knows it needs different data instead of showing the previously cached results.”
- **What I did:** Added the typed GoREST Tasks list request. It sends the active filters and optional cursor, requests assignee details and a matching total, and forwards the cancellation signal.
- **Concepts:** Query keys, server-side filters, cursor pagination.
- **Evidence:** Asked which filters belong in the Tasks query key. The intern correctly included every filter that changes the response and explained how the key separates cached results.
- **Verification:** Build and lint passed. A mocked request verified default and filtered URLs, cursor encoding, and cancellation signal forwarding.

#### Session 11 — 2026-12-16

**Cursor pagination and token setup**
- **Intern's plan:** “I think we should reset the cursor and start from the first page when the priority filter changes, since the previous cursor belongs to the old filtered results. Then we can use the new next_cursor to load more tasks.”
- **Questions they asked:** “Also, what token did you use when testing the login? Was it a real GoREST token or just a mock one? If it was a mock, tell me how to generate my own token. I don't want the actual token value recorded in REPORT.md, the code, or any logs.”
- **What I did:** Added the Tasks infinite-query hook using filters in the key and cursors as page parameters. Confirmed that login tests used test values and checked GoREST's token setup documentation.
- **Concepts:** Infinite queries, cursor ownership, filtered cache entries.
- **Evidence:** Asked what cursor to use when a priority change follows two loaded pages. The intern correctly explained why a new result set starts at page one and uses its own next cursor.
- **Verification:** Build and lint passed. A mocked query confirmed that loading more uses the current filter's cursor, a new filter starts without one, and the last page stops pagination.

#### Session 12 — 2026-12-16

**URL filters**
- **Intern's plan:** “the filters should take their initial values from the URL using useSearchParams. So if someone opens a bookmarked link with status and priority already selected, the filters should show those values and fetch the corresponding tasks. When we change a filter, we should update the URL as well.”
- **What I did:** Added the Tasks filter hook to read status, priority, assignee, and search from the URL and update individual parameters while preserving the rest. Search updates replace the current history entry.
- **Concepts:** URL as state, bookmarked filters, browser history.
- **Evidence:** Asked where bookmarked filter values should come from. The intern correctly described reading and writing through `useSearchParams` so the controls and requests share the same values.
- **Verification:** Build and lint passed. A direct check verified bookmark parsing, invalid status and priority handling, and consistent priority ordering.

#### Session 13 — 2026-12-16

**Debounced Tasks search**
- **Intern's plan:** “I think we can use useState to update the search input immediately as the user types. Then use useEffect with a setTimeout to wait around 400ms before updating the URL. If the user types again before that, we can clear the previous timeout and start a new one. This way we won't make an API request for every character typed.”
- **What I did:** Added the Tasks search input with an immediate local draft and a 400 ms delay before updating the URL. The input follows URL changes from browser history and the effect clears pending timers.
- **Concepts:** Controlled inputs, effect cleanup, debouncing, browser history.
- **Evidence:** Asked how to keep typing responsive while delaying URL updates. The intern correctly described using local input state, a timer, and cleanup to replace the previous pending update.
- **Verification:** Build and lint passed. An Edge smoke test with simulated timers verified bookmark initialization, delayed URL writes, resetting the timer on further typing, Back, and cleanup when leaving Tasks.

#### Session 14 — 2026-12-16

**Tasks table and Load more**
- **Intern's plan:** “I think we can use flatMap on data.pages to combine all the task arrays into one list and render them directly. We don't need useState for this since TanStack Query already stores the fetched data, and keeping another copy could cause synchronization issues.”
- **What I did:** Connected the Tasks route to the infinite query. Derived table rows directly from the loaded pages and added loading, empty, and retry feedback plus the Load more button.
- **Concepts:** Derived data, server state, pagination, error recovery.
- **Evidence:** Asked how to combine the pages without a local copy. The intern correctly chose `flatMap` and explained why duplicating server data can cause synchronization issues.
- **Trap planted:** T1 in `src/components/TaskTable.tsx`.
- **Verification:** Build and lint passed. An Edge smoke test with mocked responses verified the first page, retrying a failed second page while retaining the current rows, appending the second page, and hiding Load more at the end.

#### Session 15 — 2026-12-16

**Overdue count**
- **Intern's plan:** “For overdue, I think we should count tasks whose due date is before today and whose status is not done. Tasks without a due date or tasks that are already completed shouldn't count. Since we're calculating it from the loaded tasks, the count will only represent those tasks and not necessarily all tasks in GoREST.”
- **What I did:** Added one overdue rule with the browser's local date and used it for the loaded-task count and the due-date labels.
- **Concepts:** Date-only comparisons, local dates, derived counts, pagination.
- **Evidence:** Asked which loaded tasks should count as overdue. The intern correctly identified the status and date conditions and the limit of a count derived from fetched pages.
- **Verification:** Build and lint passed. Date checks covered yesterday, today, future, completed, and undated tasks. A render check confirmed one overdue label and a loaded-task count independent of GoREST's matching total.

#### Session 16 — 2026-12-16

**Assignee filter**
- **Intern's plan:** “we should use the user_id in the URL instead of their name, since the ID stays the same even if they change their display name. We can still show their name in the dropdown, but use the ID when filtering tasks.”
- **What I did:** Added a searchable assignee selector and a query that loads assignee IDs and names across user pages. Connected the selection and clear action to the Tasks URL filters.
- **Concepts:** Stable identifiers, option values and labels, URL state, cursor pagination.
- **Evidence:** Asked which user value keeps a bookmark valid after a name change. The intern correctly chose the user ID for the URL and request, with the name as the dropdown label.
- **Verification:** Build and lint passed. In Edge, mocked responses verified user pagination, the current name for a bookmarked ID, changing the task request by ID, and clearing the filter while retaining search. Vite reported a bundle-size warning before route splitting.

#### Session 17 — 2026-12-16

**Responsive filters and Figma layout**
- **Intern's plan:** “I think we should let the filters wrap onto the next line when there isn't enough space instead of squeezing them into one row. On mobile, we can make the inputs take the available width using flex-wrap and media queries.”
- **Questions they asked:** “The sidebar, table, spacing and font sizes look quite different. I was also thinking about the component structure. Are we planning to build and style the reusable components properly later once the functionality is complete, or should we handle that as we go?”
- **What I did:** Measured the Tasks frame, panel, toolbar, and rows in Figma. Added a responsive filter bar, bound status and priority to the URL, introduced a shared panel for Tasks and login, and aligned the sidebar, table, and typography to the measured design.
- **Concepts:** Flex wrapping, media queries, reusable components, theme values.
- **Evidence:** Asked how to handle filters that do not fit at phone width. The intern correctly proposed wrapping and giving phone-width inputs the available space. The intern also identified visual discrepancies and raised the cost of delaying reusable component work.
- **Verification:** Build and lint passed. Vite still reports the bundle-size warning. The browser check was stopped before the updated desktop and phone layouts could be verified.

#### Session 18 — 2026-12-16

**Expired sessions and Tasks layout checks**
- **Intern asked:** “Let's continue with the implementation.” and “continue”
- **What I did:** Reused the logout logic when a signed-in query receives HTTP 401. Verified the responsive layout and combined filters, then adjusted table column widths to keep badges readable and give task titles more room.
- **Concepts:** Session expiry, query cancellation, responsive layout.
- **Evidence:** Used the wrapping approach explained in Session 17. No new graded answer in this exchange.
- **Verification:** Build and lint passed. A mocked 401 canceled a running query, cleared the cache, and removed the session. A mocked 404 preserved it. Edge verified the measured heading, panel and row sizes, combined filters, and wrapped controls at 375 px, including badge readability after widening the table. The final column-proportion change passed build and lint. Browser automation stopped after detecting user input before that last visual recheck.

#### Session 19 — 2026-12-16

**Task form validation**
- **Intern's plan:** “I think we should first check that the task title isn't empty or just spaces, and that the due date isn't in the past when creating a new task. We should also make sure the status and priority have valid values. Since the assignee is optional, we don't need to make that mandatory. If any validation fails, we should show the error below the corresponding field instead of sending the request.”
- **What I did:** Added a shared create/edit validator that returns errors keyed by field. Shared the allowed status and priority values with the filter controls.
- **Concepts:** Client validation, field errors, nullable inputs, date-only validation.
- **Evidence:** Asked which fields should be validated before saving a new task. The intern correctly identified whitespace-only titles, create-only past-date validation, valid status and priority values, optional assignees, and where to show errors.
- **Verification:** Build and lint passed. Direct checks covered invalid fields, optional dates and assignees, valid and impossible calendar dates, and the difference between creating and editing. The validator is awaiting the form.

#### Session 20 — 2026-12-16

**Shared Task form and field-level errors**
- **Intern's plan:** “I think we can use the pointer from the 422 response to identify which field has the error. So if the pointer is /title, we can store the error message under title in our errors state and pass it to the Title input's error prop. That way the message appears directly below the correct field.”
- **What I did:** Built the controlled Task form. Connected local validation and mapped known 422 pointers to their field errors. The form takes a save handler so create and edit can share it.
- **Concepts:** Controlled inputs, JSON pointers, field errors, semantic form submission.
- **Evidence:** Asked how a 422 pointer should become an inline error. The intern correctly described looking up the field key and passing the message to the matching input's error property.
- **Trap planted:** T2 in `src/components/TaskForm.tsx`.
- **Verification:** Build and lint passed. In Edge, a form fixture confirmed that invalid title and date values prevented saving, mocked 422 messages were associated with the correct inputs, and the draft survived the rejection. The live create and edit handlers are pending.

#### Session 21 — 2026-12-16

**Create a task**
- **Intern's plan:** “I think once the task is created successfully, we should invalidate the cached tasks queries so TanStack Query can fetch the updated list from GoREST. This should also cover the different filtered task lists, since the new task might belong to any of them. Then we can redirect the user back to the Tasks page.”
- **What I did:** Connected the New task route and list button to the shared form and typed GoREST create mutation. The mutation invalidates the common Tasks list key on success and the form returns to Tasks.
- **Concepts:** Mutations, prefix invalidation, navigation on success, server errors.
- **Evidence:** Asked what should happen to cached task lists after creating a task. The intern correctly explained why invalidation should cover every filter combination and why navigation follows success.
- **Verification:** Build and lint passed. In Edge, mocked GoREST responses verified the New task link, field-level 422 errors, the POST payload, successful navigation and list refresh, and invalidation of two different cached filter combinations.

#### Session 22 — 2026-12-16

**Task detail route**
- **Intern's plan:** “I think we should get the task id from the URL using useParams and fetch that task from GoREST using TanStack Query. Once the data loads, we can fill the form with its existing values so the user can edit them. We should also show a loading state while fetching and a not found message if the task doesn't exist. This way it works even if someone opens the URL directly.”
- **What I did:** Added the GoREST detail request, a query keyed by task ID, and the task detail route with loading, not-found, retry, and read-only display states.
- **Concepts:** Route parameters, direct links, detail queries, server state.
- **Evidence:** Asked how an edit form would initialize from a direct task URL. The intern correctly described reading the ID, querying the record, and handling the loading and missing-item states before initializing the form.
- **Verification:** Build and lint passed. In Edge, mocked responses verified a direct detail link, loading, assignee and read-only display, a 404, and recovery from a failed request.

#### Session 23 — 2026-12-16

**Edit a task**
- **Intern's plan:** “we should send only the title field with its updated value, since that's the only thing the user changed. We don't need to send the other fields in the PATCH request because their values are already stored in GoREST.”
- **What I did:** Connected the shared form to task details and the edit mutation. Compared each edited value with the initial snapshot to build the PATCH body, skipped requests for unchanged drafts, and invalidated the task detail and lists after saving. Read-only samples do not open the edit form.
- **Concepts:** JSON Merge Patch, form draft versus server state, mutation invalidation.
- **Evidence:** Asked what to send when only the title changes. The intern correctly chose the title alone and explained why unchanged fields should stay on the server.
- **Verification:** Build and lint passed. In Edge, mocked responses verified direct edit, prefilled values, no request for unchanged values, a title-only PATCH, preserving an untouched field changed on the server, list invalidation, and protection for a read-only sample. A direct check verified sending null when clearing optional values.

#### Session 24 — 2026-12-16

**Delete a task**
- **Intern's plan:** “I think we should show a confirmation modal when the user clicks Delete, asking if they're sure they want to delete the task. Only after they confirm should we send the DELETE request. If they cancel, nothing should happen.”
- **What I did:** Added a shared confirmation modal on the list and detail views. The mutation sends DELETE only on confirmation, keeps the task on failure, and on success removes its cached detail and refreshes the Tasks lists. Sample tasks cannot be deleted.
- **Concepts:** Confirmation, mutation errors, HTTP 204, cache cleanup.
- **Evidence:** Asked what should happen before sending DELETE. The intern correctly separated opening and dismissing the modal from confirming the request.
- **Verification:** Command-line checks only, as requested. Build and lint passed. Server rendering verified the delete action for writable tasks and its absence for samples. Mocked requests verified the targeted DELETE, failure behavior, a successful empty response, and cache cleanup. Modal interaction remains for manual UI testing.

#### Session 25 — 2026-12-16

**Optimistic task status**
- **Intern's plan:** “we should save the previous task data from the cache before changing the status. Then we can update the UI immediately, and if GoREST rejects the request, restore the old cached data so the task goes back to its previous status. We should also show an error message when that happens.”
- **What I did:** Added the status dropdown to writable task rows. The mutation updates cached lists and the task detail immediately, remembers the previous status, restores only that status on failure, and shows an error notification. Lists refresh after pending status changes settle.
- **Concepts:** Optimistic updates, targeted rollback, concurrent mutations, derived Overdue count.
- **Evidence:** Asked what to save before showing the new status. The intern correctly described capturing the previous cached data, restoring it after failure, and explaining the failure to the user.
- **Verification:** Command-line checks only, as requested. Build and lint passed. Mocked mutations verified immediate updates, failure rollback, preservation of another task's simultaneous update and unrelated fields, error notification, cache invalidation, and the read-only guard. Interactive dropdown behavior remains for manual UI testing.

#### Session 26 — 2026-12-16

**Empty states, theme preference, and local production build**
- **Intern's plan:** “I think we should show a message like "No tasks found" when the filters don't match any tasks, along with a Clear filters button so the user can reset the filters and see all tasks again.”
- **Intern's decision:** Requested command-line checks only and deferred deployment in favor of the local app and Figma review.
- **What I did:** Added distinct empty states, connected Clear filters, added a persistent light/dark toggle and read-only lock labels, and split the three Tasks routes. Updated the README with local commands and the built route sizes.
- **Concepts:** URL reset, client preferences, lazy routes, deep-link shell fallback.
- **Evidence:** Asked what to read and write for the theme preference. The intern correctly described loading the saved theme, defaulting to light, and persisting switches across refresh.
- **Trap planted:** T3 in `src/components/TasksEmptyState.tsx`.
- **Verification:** Build and lint passed without warnings. Command-line tests verified both empty states, clearing task filter parameters while preserving unrelated ones, theme persistence, read-only and 404 routes, separate route chunks, and compiled CSS for measured spacing and mobile wrapping. HTTP checks confirmed the production preview serves the app shell for direct Tasks URLs. Live GoREST and the final visual comparison are pending the intern's manual pass.

#### Session 27 — 2026-12-17

**Demo Tasks and assignees**
- **Intern asked:** “Fix the problem also use computer mode and compare, there is no edit and delete option which is there is figma but not in Tasks, check it”
- **Intern asked:** “First remove all the sample data also the status should be updated after clicking on edit option, not directly as dropdown decause this is affecting the figma UI, observe the difference, the edit and delete option is working when i add a new task so that is fine, and as far as Asignes as conceerted put only 10 for the demo there are multiple redundant assigne names that are showing, verfiy everything using computer mode”
- **What I did:** Removed the GoREST field projection that caused HTTP 400. Limited assignee options to ten distinct display names while preserving the selected user ID. Filtered read-only sample tasks out of the list without changing GoREST data. Matched the reference's status badges and moved the status update into Edit, retaining optimistic rollback when Save changes is submitted.
- **Concepts:** Read-only API records, cursor pagination, deduplication, optimistic edit rollback.
- **Evidence:** The intern compared the rendered status column with Figma, confirmed row actions on a newly created task, and identified duplicate assignee names during live testing.
- **Verification:** Computer Mode confirmed that the earlier live list consisted of samples, Figma leaves its sample row's action cell blank, and the assignee error disappeared after refreshing with the request fix. Computer Mode then hit its usage limit. Build, lint, and command-line checks verified sample filtering and cursors, a maximum of ten distinct assignees, task-table badges and actions, and rollback when an edit with a status change fails.

#### Session 28 — 2026-12-17

**New task modal**
- **Intern's plan:** “I think we can keep the modal's open state in TasksPage using useState, since both the header button and the empty-state button are part of that page. Both buttons can call the same function to open it, and we can reuse the existing TaskForm inside the modal.”
- **What I did:** Connected both New task buttons to the same controlled modal. Reused the shared TaskForm and its existing validation and create mutation. Closing the modal leaves the current list and URL filters in place. The old creation URL redirects to Tasks.
- **Concepts:** Shared component state, controlled modal, form reuse.
- **Evidence:** Asked where to keep the open state so both buttons control one modal. The intern correctly chose the nearest common parent, TasksPage, and one shared handler.
- **Verification:** Build and lint passed. Command-line rendering confirmed both create buttons and the shared form inside the modal layout. A mocked request verified the existing POST contract. Interactive focus, cancellation, and closing on save remain pending manual verification.

#### Session 29 — 2026-12-17

**Controlled modal explain-back**
- **Evidence:** Asked why the modal receives `opened` and `onClose` even though it renders a close button. The intern explained, “The opened prop tells the modal whether it should be visible, and onClose lets it tell TasksPage to close it. Even though the modal has its own close button, the actual state is controlled by the parent. This way both New task buttons can control the same modal.” Correctly identified the parent as the state owner and the callback as the child's way to request a close.

#### Session 30 — 2026-12-17

**Trap T1 found**
- **Intern asked:** “I was going through TaskTable.tsx and noticed that we are using the array index as the key for each task row. I think this might cause issues when tasks are deleted or filtered because the indexes will change. Can we use task.id because it stays the same? This is the first bug I figured”
- **What I did:** Replaced the task row's index key with the task ID.
- **Evidence:** The intern correctly explained that deleting or filtering a row changes indexes and proposed the stable ID instead.
- **Verification:** Build and lint passed.

#### Session 31 — 2026-12-17

**Trap T3 found**
- **Intern asked:** “I also noticed that we are using useState just to store the headings in TasksEmptyState.tsx, but those values never actually change. I don't think we need state for this. We can just decide which heading to show based on whether filters are applied. Is it correct?”
- **What I did:** Removed the heading state and derived the heading during render from `filtered`.
- **Evidence:** The intern correctly identified that the heading strings are constant and that the current filter state already determines which one to show.
- **Verification:** Build and lint passed.

#### Session 32 — 2026-12-17

**Due date draft and input text**
- **Intern asked:** “I was checking TaskForm.tsx and noticed that we're getting the due date from the input ref even though we already have a draft state. I dont think we need both. We can use the draft value alone without affecting validation, especially when the date is cleared or changed. Is it correct?”
- **Evidence:** Partly correct. The cleared value and a successfully parsed date reach the draft. The intern's proposal would miss invalid typed text, which this DateInput preserves without updating the draft.

#### Session 33 — 2026-12-17

**Trap T2 found**
- **Intern asked:** “Ohh I understood why we're using the ref for the date input, so let's keep that. I noticed another issue in changeField. We are clearing the error whenever the user types something, even if the new value is still invalid. For example, if the title is empty and I try submitting, it shows an error. But if I enter just a space, the error disappears even though the title is still invalid. Is this the trap>”
- **Intern's plan:** “I think we should track whether the user has already tried submitting and revalidate the field when they change it after that. Keep the existing date validation working as it is. Can we make this change and check it?”
- **What I did:** Reused the same field rules on submit and on subsequent edits. Kept the due date ref and checked raw date typing after the first submit attempt.
- **Evidence:** The intern correctly identified that editing an invalid field could hide its error and proposed checking the new value after the first submit attempt.
- **Verification:** Build and lint passed. Command-line checks covered whitespace titles, valid corrections, impossible dates, cleared dates, and past dates on create and edit. Interactive browser checks were not run.

#### Session 34 — 2026-12-17

**Unused setup placeholders**
- **Intern asked:** “I checked the index.ts files inside api, hooks, pages and store. They contain only placeholder comments, and I didnot find any imports using them. Can we remove those four files after confirming they're not referenced anywhere?”
- **What I did:** Confirmed that the four files contained only comments. Checked direct and directory imports, configuration, and dynamic file matching before removing them.
- **Evidence:** The intern identified setup scaffolding and checked its usage before proposing removal.
- **Verification:** All four files are gone. Build and lint passed and the generated asset names were unchanged.

#### Session 35 — 2026-12-17

**Edit task modal**
- **Intern asked:** “Whenever the Edit button is clicked i want it to open it as a modal and not as a seperate page with search query, but when directly clickedon task it shoul open /tasks/:id which is happening currently”
- **What I did:** Reused the shared TaskForm in an Edit modal on the table and detail page. Removed query-driven edit mode and kept task titles linked to the task detail route.
- **Concepts:** Modal state, form reuse, navigation versus a local interaction.
- **Evidence:** The intern distinguished editing the current task in place from navigating to its detail view.
- **Verification:** Build and lint passed. Command-line rendering verified that Edit is a button, task titles still link to their detail route, and a direct task URL displays the detail view. Browser interaction was not tested.

#### Session 36 — 2026-12-17

**Hold to delete and theme switch animation**
- **Intern asked:** “In DeleteTaskButton.tsx, we already have a confirmation modal with Delete and Cancel buttons. I want to change the Delete button to a hold to delete button. The user should hold it for 1.5 seconds before the task gets deleted. Use `onPointerDown` to start the timer and `onPointerUp`, `onPointerLeave` and `onPointerCancel` to reset it if released early. While holding, show a progress fill on the button using CSS in `DeleteTaskButton.module.css`. Once the hold is complete, call the existing delete mutation. Make sure it works on mobile too. Second, in `ThemeToggle.tsx`, I want a small squash animation whenever the theme is switched. Use CSS keyframes and `scale()` so the toggle briefly compresses and stretches before returning to normal. Add the styles in the existing CSS file or create a separate CSS module if needed.Don't change the existing delete logic, theme functionality or overall UI. Keep the animations smooth and subtle, and handle reduced-motion preferences as well.”
- **What I did:** Added pointer and keyboard hold confirmation with a CSS progress fill. Reused the delete mutation and theme switch. Added theme icon keyframes and reduced-motion styles.
- **Concepts:** Pointer events, timer cleanup, keyboard input, CSS keyframes.
- **Evidence:** The intern identified early release, pointer exit, cancellation, and reduced-motion preferences as behaviors to handle.
- **Verification:** Build and lint passed. Command-line event tests covered 1500 ms timing, cancellation, touch dragging out, keyboard input, timer cleanup, and theme toggles. Compiled CSS checks covered progress and reduced motion. Touch hardware and visual animation were not tested.

#### Session 37 — 2026-12-17

**Completed task editing**
- **Intern asked:** “Once the done button is clicked the task should be closed and should not be open to edit again and chagne status”
- **What I did:** Hide Edit for completed tasks and guard the edit mutation against changing a completed task. A failed completion still rolls back and keeps the task editable.
- **Verification:** Build and lint passed. Command-line tests verified saving and rolling back Done, blocking a reopening request, and hiding Edit from completed rows and details.

#### Session 38 — 2026-12-17

**Status changes from the Tasks table**
- **Intern asked:** “I have another UI change, In the /tasks where all tasks are displayed  the user should be able to update the status then there itself instead of going to edit and do it, the figma design should not change”
- **What I did:** Used the existing status pill as the trigger for a menu and reused the edit mutation to send a status-only change. Completed and read-only tasks display a static pill.
- **Concepts:** Accessible menu trigger, optimistic updates, rollback.
- **Evidence:** The intern asked for a direct status action while keeping the Figma styling. Asked what should happen to the pill if GoREST rejects a change. Answer pending.
- **Verification:** Build and lint passed. Command-line rendering and mocked requests covered the menu trigger, status-only PATCH, rollback in filtered lists and detail, and the Done lock. Browser and Figma comparison were not run.
