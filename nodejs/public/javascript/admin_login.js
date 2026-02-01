function setupLoginForm() {
  const form = document.getElementById("adminLoginForm");

  if (!form) {
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      alert("Please enter both email and password");
      return;
    }

    // Disable button during request
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Logging in...";
    }

    try {
      // Create an AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const res = await fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const rawResponse = await res.text();
      
      try {
        const data = JSON.parse(rawResponse);
        
        if (data.success) {
          window.location.href = data.redirect;
        } else {
          alert(data.error || "Login failed");
          // Re-enable button
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Login";
          }
        }
      } catch (parseError) {
        alert("Server returned invalid response. Please try again.");
        // Re-enable button
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Login";
        }
      }
    } catch (error) {
      let errorMessage = error.message;
      if (error.name === 'AbortError') {
        errorMessage = "Request timed out. The server may be slow or not responding.";
      }
      
      alert(`Network error: ${errorMessage}\n\nMake sure the server is running on http://localhost:8001`);
      // Re-enable button
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Login";
      }
    }
  });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener("DOMContentLoaded", setupLoginForm);
} else {
  // DOM is already loaded
  setupLoginForm();
}