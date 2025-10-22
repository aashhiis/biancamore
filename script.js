(() => {
  const USERS_PATH = 'users.json';
  const ENABLE_PERSIST = true;

  // Элементы
  const loginForm = document.getElementById('login-form');
  const inputUsername = document.getElementById('input-username');
  const inputPassword = document.getElementById('input-password');
  const errorMsg = document.getElementById('error-msg');
  const authCard = document.getElementById('auth-card');
  const dashboard = document.getElementById('dashboard');
  const userNameEl = document.getElementById('user-name');
  const userEmailEl = document.getElementById('user-email');
  const userAvatar = document.getElementById('user-avatar');
  const btnLogout = document.getElementById('btn-logout');
  const productGrid = document.getElementById('product-grid');
  const cartCountEl = document.getElementById('cart-count');

  let users = [];
  let cartCount = 0;
  let currentUser = null;

  async function loadUsers() {
    try {
      const res = await fetch(USERS_PATH, { cache: "no-store" });
      users = await res.json();
    } catch (e) {
      showError('Ошибка загрузки users.json. Используйте локальный сервер.');
      users = [];
    }
  }

  function showError(msg) {
    errorMsg.textContent = msg;
  }

  function authenticate(username, password) {
    const user = users.find(u => u.username === username);
    if (!user) return showError('Пользователь не найден.');
    if (user.password !== password) return showError('Неверный пароль.');
    return user;
  }

  function getInitials(name) {
    if (!name) return '?';
    const parts = name.split(' ');
    return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
  }

  function setLoggedIn(user) {
    currentUser = user;
    userNameEl.textContent = `Привет, ${user.name.split(' ')[0]}!`;
    userEmailEl.textContent = user.email;
    userAvatar.textContent = getInitials(user.name);
    authCard.classList.add('hidden');
    dashboard.classList.remove('hidden');
    if (ENABLE_PERSIST) localStorage.setItem('auth_user', user.username);
    renderProducts();
  }

  function logout() {
    authCard.classList.remove('hidden');
    dashboard.classList.add('hidden');
    if (ENABLE_PERSIST) localStorage.removeItem('auth_user');
    cartCount = 0;
    updateCart();
  }

  function updateCart() {
    cartCountEl.textContent = cartCount;
  }

  function renderProducts() {
    const products = [
      { name: "Rainbowwwdash", price: 1599, img: "https://i.ytimg.com/vi/eNQ3IIyAnKg/maxresdefault.jpg" },
      { name: "Clear soul", price: 1990, img: "https://i.pinimg.com/736x/1a/a1/21/1aa121604e722cd4d976bf166a704781.jpg" },
      { name: "AntarIce", price: 1390, img: "https://yt3.googleusercontent.com/ytc/AIdro_lbepDzSbQM5Hf8AQvQcchcpWT0Vu6Z8yggEv-9-3lRYQ=s900-c-k-c0x00ffffff-no-rj" },
      { name: "Mint Cloud Fluff", price: 2490, img: "https://avatars.mds.yandex.net/i?id=2886ac9c33a463dbdef4e3f900028cab_l-7013580-images-thumbs&n=13" },
      { name: "Butter couple", price: 1990, img: "https://m.media-amazon.com/images/I/715mX7zdqmL._AC_UL960_QL65_.jpg" }
    ];

    productGrid.innerHTML = '';
    products.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product';
      card.innerHTML = `
        <img src="${prod.img}" alt="${prod.name}">
        <h4>${prod.name}</h4>
        <p>${prod.price} ₸</p>
        <button class="btn buy-btn">Купить</button>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        cartCount++;
        updateCart();
        card.querySelector('.buy-btn').textContent = '✅ В корзине';
        card.querySelector('.buy-btn').disabled = true;
      });
      productGrid.appendChild(card);
    });
  }

  // События
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showError('');
    const user = authenticate(inputUsername.value.trim(), inputPassword.value);
    if (user) setLoggedIn(user);
  });
  btnLogout.addEventListener('click', logout);

  // Инициализация
  (async function init() {
    await loadUsers();
    if (ENABLE_PERSIST) {
      const saved = localStorage.getItem('auth_user');
      if (saved) {
        const user = users.find(u => u.username === saved);
        if (user) return setLoggedIn(user);
      }
    }
  })();
})();