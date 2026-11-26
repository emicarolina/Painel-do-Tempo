const formulario = document.getElementById("area-formulario");
const campoCidade = document.getElementById("cidade");
const areaMensagemDeErro = document.getElementById("area-mensagem-de-erro");
const areaTempoAtual = document.getElementById("area-tempo-atual");
const areaProximosDias = document.getElementById("area-proximos-dias");
const campoCidadeEstado = document.getElementById("cidade-estado");
const campoTemperatura = document.getElementById("temperatura");
const campoCondicao = document.getElementById("condicao");
const campoUmidade = document.getElementById("umidade");
const campoVento = document.getElementById("vento");
const listaProximosDias = document.getElementById("lista-proximos-dias");

const condicoes = {
  0: "Céu limpo",
  1: "Predominantemente limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Neblina",
  51: "Garoa",
  53: "Garoa",
  55: "Garoa",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  80: "Pancadas de chuva",
  81: "Pancadas de chuva",
  82: "Pancadas de chuva",
  95: "Trovoada",
};

formulario.addEventListener("submit", (event) => {
  event.preventDefault();

  areaMensagemDeErro.textContent = "";
  areaTempoAtual.hidden = true;
  areaProximosDias.hidden = true;

  const cidadeDigitada = campoCidade.value;

  buscarCoordenadas(cidadeDigitada);
});

async function buscarCoordenadas(cidade) {
  try {
    const resposta = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt`,
    );

    if (!resposta.ok) {
      areaMensagemDeErro.textContent =
        "Não foi possível buscar a cidade. Tente novamente.";
      return;
    }

    const dados = await resposta.json();

    if (!dados.results) {
      areaMensagemDeErro.textContent = "Cidade não encontrada.";
      return;
    }

    const local = dados.results[0];

    const latitude = local.latitude;
    const longitude = local.longitude;
    const nomeDaCidade = local.name;
    const estado = local.admin1;

    campoCidadeEstado.textContent = `${nomeDaCidade}, ${estado}`;

    buscarPrevisao(latitude, longitude);
  } catch (erro) {
    areaMensagemDeErro.textContent = "Erro de conexão. Verifique sua internet.";
    console.error(erro);
  }
}

async function buscarPrevisao(latitude, longitude) {
  try {
    const resposta = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
    );

    if (!resposta.ok) {
      areaMensagemDeErro.textContent =
        "Não foi possível obter a previsão. Tente novamente.";
      return;
    }

    const dados = await resposta.json();

    const dadosTempoAtual = dados.current;

    const temperatura = dadosTempoAtual.temperature_2m;
    const umidade = dadosTempoAtual.relative_humidity_2m;
    const vento = dadosTempoAtual.wind_speed_10m;
    const condicao = dadosTempoAtual.weather_code;

    campoTemperatura.textContent = `${temperatura.toLocaleString("pt-BR")}°C`;
    campoUmidade.textContent = `${umidade}%`;
    campoVento.textContent = `${vento.toLocaleString("pt-BR")} km/h`;
    campoCondicao.textContent = condicoes[condicao] ?? "Condição desconhecida";

    areaTempoAtual.hidden = false;

    const proximasDatas = dados.daily.time;
    const proximasTemperaturasMaximas = dados.daily.temperature_2m_max;
    const proximasTemperaturasMinimas = dados.daily.temperature_2m_min;

    listaProximosDias.textContent = "";

    proximasDatas.forEach((data, indice) => {
      const maxima = proximasTemperaturasMaximas[indice];
      const minima = proximasTemperaturasMinimas[indice];

      const itemLista = document.createElement("li");
      const itemData = document.createElement("strong");
      const itemMaxima = document.createElement("span");
      const itemMinima = document.createElement("span");

      const dataDividida = data.split("-");
      const dataFormatada = `${dataDividida[2]}/${dataDividida[1]}`;

      itemData.textContent = dataFormatada;
      itemMaxima.textContent = `Máx: ${maxima.toLocaleString("pt-BR")}°C`;
      itemMinima.textContent = `Mín: ${minima.toLocaleString("pt-BR")}°C`;

      itemLista.appendChild(itemData);
      itemLista.appendChild(itemMaxima);
      itemLista.appendChild(itemMinima);

      listaProximosDias.appendChild(itemLista);
    });

    areaProximosDias.hidden = false;
  } catch (erro) {
    areaMensagemDeErro.textContent = "Erro de conexão. Verifique sua internet.";
    console.error(erro);
  }
}
