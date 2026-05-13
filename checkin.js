// Sample data for gallery (for demonstration)
    const sampleCheckins = [
      { city: 'Pune', hours: 40, meals: 120, timestamp: '40 seconds ago' },
      { city: 'Kolkata', hours: 30, meals: 95, timestamp: '7 minutes ago' },
      { city: 'Jodhpur', hours: 25, meals: 80, timestamp: '8 minutes ago' },
      { city: 'Ahmedabad', hours: 35, meals: 110, timestamp: '10 minutes ago' },
      { city: 'Jodhpur', hours: 28, meals: 90, timestamp: '12 minutes ago' },
      { city: 'Kolkata', hours: 32, meals: 100, timestamp: '16 minutes ago' },
      { city: 'Mumbai', hours: 45, meals: 140, timestamp: '20 minutes ago' },
      { city: 'Jodhpur', hours: 30, meals: 100, timestamp: '27 minutes ago' },
      { city: 'Pune', hours: 38, meals: 115, timestamp: '30 minutes ago' },
      { city: 'Chandigarh', hours: 35, meals: 105, timestamp: '35 minutes ago' },
      { city: 'Jodhpur', hours: 32, meals: 98, timestamp: '37 minutes ago' },
      { city: 'Mumbai', hours: 42, meals: 130, timestamp: '25 minutes ago' },
    ];

    // ─── SCROLL TO FORM ─── 
    document.getElementById('scrollToForm').addEventListener('click', () => {
      document.getElementById('checkinFormSection').scrollIntoView({ behavior: 'smooth' });
    });

    // ─── LOAD GALLERY ─── 
    function loadGallery() {
      const gallery = document.getElementById('checkinGallery');
      gallery.innerHTML = '';

      sampleCheckins.forEach((checkin, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.innerHTML = `
          <div class="gallery-image">📸</div>
          <h4>${checkin.city}</h4>
          <p>${checkin.timestamp}</p>
        `;
        gallery.appendChild(item);
      });

      // Update stats
      const totalRobins = sampleCheckins.length;
      const totalMeals = sampleCheckins.reduce((sum, c) => sum + c.meals, 0);
      
      document.getElementById('totalRobins').textContent = totalRobins;
      document.getElementById('totalMeals').textContent = totalMeals.toLocaleString();
    }

    // ─── LOAD HIGHLIGHTS ─── 
    function loadHighlights() {
      const highlightsGrid = document.getElementById('highlightsGrid');
      highlightsGrid.innerHTML = '';

      const cityStats = {};
      sampleCheckins.forEach(c => {
        if (!cityStats[c.city]) {
          cityStats[c.city] = { count: 0, meals: 0 };
        }
        cityStats[c.city].count++;
        cityStats[c.city].meals += c.meals;
      });

      const sorted = Object.entries(cityStats)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10);

      sorted.forEach((entry, index) => {
        const [city, stats] = entry;
        const item = document.createElement('div');
        item.className = 'highlight-item';
        item.innerHTML = `
          <div class="highlight-rank">${index + 1}</div>
          <div class="highlight-content">
            <h4>${city}</h4>
            <p>${stats.count} check-ins • ${stats.meals} meals</p>
          </div>
        `;
        highlightsGrid.appendChild(item);
      });
    }

    // ─── CHECKIN FORM HANDLING ─── 
    const form = document.getElementById('checkinForm');
    const successMsg = document.getElementById('successMsg');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const checkinData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        city: document.getElementById('city').value,
        date: document.getElementById('checkinDate').value,
        hours: parseInt(document.getElementById('hours').value),
        meals: parseInt(document.getElementById('meals').value),
        activity: document.getElementById('activity').value,
        notes: document.getElementById('notes').value,
        timestamp: new Date().toLocaleString(),
      };

      // Save to localStorage
      let checkins = JSON.parse(localStorage.getItem('checkins')) || [];
      checkins.push(checkinData);
      localStorage.setItem('checkins', JSON.stringify(checkins));

      // Show success message
      successMsg.classList.add('show');
      form.reset();

      // Reload gallery and leaderboard
      loadGallery();
      loadHighlights();
      loadLeaderboard();

      setTimeout(() => {
        successMsg.classList.remove('show');
      }, 3000);
    });

    // ─── LOAD LEADERBOARD ─── 
    function loadLeaderboard() {
      const storedCheckins = JSON.parse(localStorage.getItem('checkins')) || [];
      const leaderboardList = document.getElementById('leaderboardList');
      leaderboardList.innerHTML = '';

      // Aggregate by name
      const contributors = {};
      storedCheckins.forEach(c => {
        if (!contributors[c.name]) {
          contributors[c.name] = { hours: 0, meals: 0, city: c.city };
        }
        contributors[c.name].hours += c.hours || 0;
        contributors[c.name].meals += c.meals || 0;
      });

      // Sort and display top 5
      const sorted = Object.entries(contributors)
        .sort((a, b) => b[1].hours - a[1].hours)
        .slice(0, 5);

      if (sorted.length === 0) {
        leaderboardList.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No check-ins yet. Submit your check-in above!</p>';
        return;
      }

      sorted.forEach((entry, index) => {
        const [name, stats] = entry;
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        item.innerHTML = `
          <div class="rank-badge">#${index + 1}</div>
          <div class="contributor-info">
            <h3>${name}</h3>
            <p>${stats.city} • ${stats.hours} hours</p>
          </div>
          <div class="contributor-stats">
            <p>${stats.meals} meals</p>
          </div>
        `;
        leaderboardList.appendChild(item);
      });
    }

    // ─── INITIALIZE PAGE ─── 
    loadGallery();
    loadHighlights();
    loadLeaderboard();