const statusText = document.querySelector("#status-text");
const statusDot = document.querySelector("#status-dot");
const message = document.querySelector("#message");
const postText = document.querySelector("#post-text");
const counter = document.querySelector("#counter");
const publishButton = document.querySelector("#publish");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

async function refreshStatus() {
  try {
    const response = await fetch("/auth/x/status");
    const data = await response.json();
    if (data.connected) {
      statusText.textContent = `Connected as @${data.user?.username || "X user"}`;
      statusDot.classList.add("online");
    } else {
      statusText.textContent = "Not connected";
      statusDot.classList.remove("online");
    }
  } catch {
    statusText.textContent = "Unable to check connection";
  }
}

postText.addEventListener("input", () => {
  counter.textContent = `${postText.value.length} / 280`;
});

document.querySelector("#post-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = postText.value.trim();
  if (!text) return showMessage("Write something before publishing.", true);

  publishButton.disabled = true;
  publishButton.textContent = "Publishing…";
  showMessage("");

  try {
    const response = await fetch("/auth/x/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not publish post.");
    showMessage(`Post published. ID: ${data.post?.id || "created"}`);
    postText.value = "";
    counter.textContent = "0 / 280";
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    publishButton.disabled = false;
    publishButton.textContent = "Publish post";
  }
});

document.querySelector("#disconnect").addEventListener("click", async () => {
  const response = await fetch("/auth/x/disconnect", { method: "POST" });
  if (response.ok) {
    showMessage("X account disconnected from this demo session.");
    await refreshStatus();
  }
});

refreshStatus();
