import './App.css'

const app = document.querySelector('#app');

// --- VIEWS ---

function renderHome() {
  app.innerHTML = `
    <div class="home-container">
      <header class="header">
        <div class="logo">🚗 RideShare</div>
        <div class="auth-buttons">
          <button id="nav-login" class="nav-btn">Login</button>
          <button id="nav-signup" class="nav-btn primary">Signup</button>
        </div>
      </header>
      
      <main class="hero-section">
        <h1>Welcome to Dynamic Ride-Sharing</h1>
        <p>Join our community to ride or drive.</p>
        
        <img src="https://img.icons8.com/illustrations/fluorine/512/car-sharing.png" alt="Ride Sharing" style="width: 300px; height: 300px; display: block; margin: 20px auto; border-radius: 20px;">
      </main>
    </div>
  `;

  document.getElementById('nav-login').addEventListener('click', renderLogin);
  document.getElementById('nav-signup').addEventListener('click', renderSignup);
}

function renderLogin() {
  app.innerHTML = `
    <div class="auth-container">
      <button id="back-home" class="back-btn">← Home</button>
      <h2>Login</h2>
      <form id="login-form">
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="email" required placeholder="Enter your email">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="password" required placeholder="Enter your password">
        </div>
        <button type="submit" class="submit-btn">Login</button>
      </form>
      <p class="switch-auth">Don't have an account? <span id="go-signup">Signup</span></p>
    </div>
  `;

  document.getElementById('back-home').addEventListener('click', renderHome);
  document.getElementById('go-signup').addEventListener('click', renderSignup);

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    fetch('http://localhost:8080/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          alert(`Welcome back, ${data.name}!`);
          if (data.role === 'DRIVER') {
            alert("Driver Dashboard Coming Soon!");
          } else {
            renderDashboard();
          }
        } else {
          alert(data.message);
        }
      })
      .catch(err => alert("Error connecting to server"));
  });
}

function renderSignup() {
  app.innerHTML = `
    <div class="auth-container">
      <button id="back-home" class="back-btn">← Home</button>
      <h2>Create Account</h2>
      <form id="signup-form">
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="name" required placeholder="Enter your full name">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="email" required placeholder="Enter your email">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="password" required placeholder="Unknown password">
        </div>
        <div class="form-group">
          <label>I want to be a:</label>
          <select id="role">
            <option value="USER">Passenger</option>
            <option value="DRIVER">Driver</option>
          </select>
        </div>
        <button type="submit" class="submit-btn">Sign Up</button>
      </form>
      <p class="switch-auth">Already have an account? <span id="go-login">Login</span></p>
    </div>
  `;

  document.getElementById('back-home').addEventListener('click', renderHome);
  document.getElementById('go-login').addEventListener('click', renderLogin);

  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    fetch('http://localhost:8080/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          alert("Registration Successful! Please Login.");
          renderLogin();
        } else {
          alert(data.message);
        }
      })
      .catch(err => alert("Error connecting to server"));
  });
}

function renderDashboard() {
  // This fetches data from your Spring Boot Backend (Amit & Suresh)
  fetch('http://localhost:8080/api/rides')
    .then(res => res.json())
    .then(data => {
      app.innerHTML = `
        <div style="font-family: Arial; text-align: center; padding: 20px;">
          <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <button id="back-home" style="background: #6c757d; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;">← Logout</button>
            <h1 style="color: #007bff; margin: 0;">🚗 Dynamic Ride-Sharing Platform</h1>
            <div style="width: 80px;"></div> <!-- Spacer for centering -->
          </header>

          <div style="display: flex; justify-content: center; gap: 20px; margin-top: 20px; flex-wrap: wrap;">
            ${data.map(ride => `
              <div style="border: 2px solid #ddd; padding: 20px; border-radius: 15px; width: 200px; background: white; box-shadow: 0 4px 8px rgba(0,0,0,0.1); color: #333;">
                <h3>👤 Driver: ${ride.driver}</h3>
                <p>📍 ${ride.route}</p>
                <button onclick="alert('Booking confirmed for ${ride.driver}')" style="background: #28a745; color: white; border: none; padding: 10px; border-radius: 5px; cursor: pointer;">Book Now</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      document.querySelector('#back-home').addEventListener('click', renderHome);
    })
    .catch(err => {
      app.innerHTML = `
        <div style="text-align: center; padding: 20px;">
          <button id="back-home-err" style="margin-bottom: 20px;">← Home</button>
          <h1>Error: Please ensure your Java Backend is running!</h1>
        </div>`;
      document.querySelector('#back-home-err').addEventListener('click', renderHome);
    });
}

// Initial Render
renderHome();

