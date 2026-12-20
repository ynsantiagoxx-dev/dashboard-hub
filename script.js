// ===== ELEMENTOS DA PÁGINA =====
const weatherContent = document.querySelector("#weatherContent");
const currencyContent = document.querySelector("#currencyContent");
const pokemonForm = document.querySelector("#pokemonForm");
const pokemonInput = document.querySelector("#pokemonInput");
const pokemonResult = document.querySelector("#pokemonResult");
const cepForm = document.querySelector("#cepForm");
const cepInput = document.querySelector("#cepInput");
const cepResult = document.querySelector("#cepResult");
const dogContent = document.querySelector("#dogContent");

// Mostra mensagens de carregamento e erro de forma padronizada.
function showLoading(element, message) {
  element.innerHTML = `<div class="loading"><span class="spinner"></span>${message}</div>`;
}
function showError(element, message) {
  element.innerHTML = `<p class="error-message">${message}</p>`;
}

// ===== API 1: OPEN-METEO (CLIMA) =====
async function loadWeather() {
  showLoading(weatherContent, "Buscando clima...");
  try {
    // Coordenadas aproximadas de Goiânia (GO).
    const url = "https://api.open-meteo.com/v1/forecast?latitude=-16.6869&longitude=-49.2648&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=America%2FSao_Paulo";
    const response = await fetch(url);
    if (!response.ok) throw new Error("Não foi possível consultar o clima.");
    const data = await response.json();
    const current = data.current;
    const descriptions = {
      0: ["Céu limpo", "☀️"], 1: ["Predominantemente limpo", "🌤️"],
      2: ["Parcialmente nublado", "⛅"], 3: ["Nublado", "☁️"],
      45: ["Neblina", "🌫️"], 48: ["Neblina com geada", "🌫️"],
      51: ["Garoa leve", "🌦️"], 53: ["Garoa moderada", "🌦️"],
      55: ["Garoa intensa", "🌧️"], 61: ["Chuva leve", "🌧️"],
      63: ["Chuva moderada", "🌧️"], 65: ["Chuva forte", "🌧️"],
      80: ["Pancadas de chuva", "🌦️"], 81: ["Pancadas moderadas", "🌧️"],
      82: ["Pancadas fortes", "⛈️"], 95: ["Trovoadas", "⛈️"]
    };
    const [description, icon] = descriptions[current.weather_code] || ["Condição variável", "🌡️"];
    weatherContent.innerHTML = `
      <div class="weather-main">
        <span class="weather-symbol">${icon}</span>
        <div><div class="temperature">${Math.round(current.temperature_2m)}°C</div>
        <div class="weather-description">${description}</div></div>
      </div>
      <div class="weather-details">
        <span> Sensação <strong>${Math.round(current.apparent_temperature)}°</strong></span>
        <span> Umidade <strong>${current.relative_humidity_2m}%</strong></span>
        <span> Vento <strong>${Math.round(current.wind_speed_10m)} km/h</strong></span>
      </div>`;
  } catch (error) {
    console.error("Erro no clima:", error);
    showError(weatherContent, "Não foi possível carregar o clima. Tente atualizar o painel.");
  }
}

// ===== API 2: AWESOMEAPI (COTAÇÃO) =====
async function loadCurrencies() {
  showLoading(currencyContent, "Consultando cotações...");
  try {
    const response = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL");
    if (!response.ok) throw new Error("Falha ao consultar moedas.");
    const data = await response.json();
    const usd = data.USDBRL;
    const eur = data.EURBRL;
    currencyContent.innerHTML = `
      <div class="currency-list">
        <div class="currency-item">
          <div class="currency-code">🇺🇸 DÓLAR · USD/BRL</div>
          <div class="currency-value">R$ ${Number(usd.bid).toFixed(2).replace(".", ",")}</div>
          <div class="currency-change">Compra por 1 dólar</div>
        </div>
        <div class="currency-item">
          <div class="currency-code">🇪🇺 EURO · EUR/BRL</div>
          <div class="currency-value">R$ ${Number(eur.bid).toFixed(2).replace(".", ",")}</div>
          <div class="currency-change">Compra por 1 euro</div>
        </div>
      </div>`;
  } catch (error) {
    console.error("Erro nas moedas:", error);
    showError(currencyContent, "Não foi possível carregar as cotações. Tente novamente.");
  }
}

// ===== API 3: POKEAPI (PESQUISA DE POKÉMON) =====
pokemonForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const search = pokemonInput.value.trim().toLowerCase();
  if (!search) return;
  showLoading(pokemonResult, "Procurando Pokémon...");
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(search)}`);
    if (response.status === 404) throw new Error("Pokémon não encontrado. Confira o nome ou número.");
    if (!response.ok) throw new Error("A consulta falhou. Tente novamente.");
    const pokemon = await response.json();
    const types = pokemon.types.map(item => `<span class="type-pill">${item.type.name}</span>`).join("");
    pokemonResult.innerHTML = `
      <div class="pokemon-info">
        <img src="${pokemon.sprites.front_default || ""}" alt="Imagem de ${pokemon.name}">
        <div><div class="pokemon-name">${pokemon.name}</div>
        <div class="pokemon-meta">Nº ${String(pokemon.id).padStart(3, "0")} · Altura ${pokemon.height / 10} m</div>
        <div>${types}</div></div>
      </div>`;
  } catch (error) {
    console.error("Erro na PokéAPI:", error);
    showError(pokemonResult, error.message);
  }
});

// ===== API 4: BRASILAPI (CONSULTA DE CEP) =====
cepInput.addEventListener("input", () => {
  const digits = cepInput.value.replace(/\D/g, "").slice(0, 8);
  cepInput.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
});
cepForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const cep = cepInput.value.replace(/\D/g, "");
  if (cep.length !== 8) {
    showError(cepResult, "Digite um CEP válido com 8 números.");
    return;
  }
  showLoading(cepResult, "Consultando endereço...");
  try {
    const response = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);
    if (response.status === 404) throw new Error("CEP não encontrado. Confira os números.");
    if (!response.ok) throw new Error("Não foi possível consultar esse CEP.");
    const address = await response.json();
    cepResult.innerHTML = `
      <div class="cep-address">
        <strong>${address.street || "Logradouro não informado"}</strong>
        ${address.neighborhood || "Bairro não informado"}<br>
        ${address.city} - ${address.state}<br>
        CEP: ${address.cep}
      </div>`;
  } catch (error) {
    console.error("Erro na BrasilAPI:", error);
    showError(cepResult, error.message);
  }
});

// ===== API 5: DOG CEO (IMAGEM ALEATÓRIA) =====
async function loadDog() {
  showLoading(dogContent, "Procurando um dog...");
  try {
    const response = await fetch("https://dog.ceo/api/breeds/image/random");
    if (!response.ok) throw new Error("Não foi possível buscar uma imagem.");
    const data = await response.json();
    if (data.status !== "success") throw new Error("A API não retornou uma imagem.");
    dogContent.innerHTML = `<img src="${data.message}" alt="Foto aleatória de cachorro">`;
  } catch (error) {
    console.error("Erro na Dog CEO API:", error);
    showError(dogContent, "Não foi possível carregar a imagem. Tente novamente.");
  }
}

// ===== MODO CLARO / ESCURO COM LOCALSTORAGE =====
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = document.querySelector("#themeIcon");
function applyTheme(theme) {
  document.body.classList.toggle("light-theme", theme === "light");
  themeIcon.textContent = theme === "light" ? "☀" : "☾";
  localStorage.setItem("dashboard-theme", theme);
}
const savedTheme = localStorage.getItem("dashboard-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("light-theme") ? "dark" : "light";
  applyTheme(nextTheme);
});

// ===== DATA E BOTÕES DE ATUALIZAÇÃO =====
document.querySelector("#todayDate").textContent = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long", day: "2-digit", month: "long", year: "numeric"
}).format(new Date());

document.querySelector("#newDogButton").addEventListener("click", loadDog);
document.querySelector("#refreshAll").addEventListener("click", () => {
  loadWeather();
  loadCurrencies();
  loadDog();
});

// Carrega os dados assim que a página abre.
loadWeather();
loadCurrencies();
loadDog();
