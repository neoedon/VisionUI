# Toast feedback

Open **Components → Toast** and choose **Show stack**. The newest message sits in front of up to two earlier cards. Hover, tap or press F8 to expand all active messages. Move the pointer and focus outside the stack to fold it again.

The newest card stays in place as the others slide apart and their contents fade in. Moving the pointer back mid-transition reverses the motion from the current position. Adding another message while the stack is folded or folding slides the previous card behind it without first opening a full row. The [stack transition](../plans/studio/toast-stack.json) follows the Controls duration. With reduced motion, both states appear immediately.

Try **Move file** and **Undo move**, then **Simulate failure** and **Retry**. The export is a local simulation. It creates no file and makes no request.

## React integration

The registry ships `Toast`, `ToastProvider` and `useToast` in `ui/overlays.tsx`. A host calls `useToast()` once and renders the returned `toast` inside its provider. Separate workspaces can use independent stacks.

- `show({ title, status, description, action })` adds a message with its own dismissal timer and returns its ID.
- `promise(task, { loading, success, error })` accepts a promise or a function returning one. Each outcome accepts a title string or a function returning message content. The caller receives the task result or rejection. Handle the rejection even when the toast offers a retry.
- A loading message stays in the stack until the task settles or the user dismisses it. Concurrent tasks update their own cards in place. Dismissing one leaves the operation running and prevents its result from reopening the toast.
- `dismiss(id)` removes one message. `dismiss()` clears the stack.
- `useToast({ compact: true })` keeps only the latest message for inline feedback. Pair it with an anchored provider inside a dialog or below search.

Closing a notification disables its controls immediately. The card fades while the stack closes the gap. In the folded stack, the next message shows through the fade. The animation uses the existing [exit duration](../plans/studio/toast-exit.json). Reduced motion skips both the fade and the movement.

The original controlled and uncontrolled Toast APIs remain available. The status values are `success`, `danger`, `warning`, `info` and `loading`. Omitting status keeps the message plain. Hover or focus pauses dismissal. F8 focuses the newest notification, Tab reaches actions and earlier cards, and Escape closes the focused notification.

Contacts and CRM share the removal and undo flow. Email lets the user undo a move between folders. Customer support keeps compact feedback below search or inside the active dialog. Its queue, reply and details patterns share the same host behavior.

The [component plan](../plans/studio/toast-feedback.json) records the structure and approved semantic tokens. Runtime callbacks and task data belong to trusted React code. The JSON allowlist for Toast and ToastProvider is unchanged.
