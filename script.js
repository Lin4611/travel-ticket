let travelDatas = [];
let chart = null;
const el = {
  name: document.getElementById("ticket-name"),
  imgUrl: document.getElementById("ticket-img-url"),
  region: document.getElementById("ticket-region"),
  price: document.getElementById("ticket-price"),
  num: document.getElementById("ticket-num"),
  rate: document.getElementById("ticket-rate"),
  desc: document.getElementById("ticket-description"),

  addBtn: document.querySelector(".add-ticket-btn"),
  filterSearch: document.querySelector(".region-search"),
  resultText: document.getElementById("search-result-text"),
  cardArea: document.querySelector(".ticket-card-area"),
};
const msg = {
  name: document.getElementById("ticket-name-message"),
  region: document.getElementById("ticket-region-message"),
  price: document.getElementById("ticket-price-message"),
  num: document.getElementById("ticket-num-message"),
  rate: document.getElementById("ticket-rate-message"),
  desc: document.getElementById("ticket-description-message"),
};
const requiredFields = [
  { input: el.name, message: msg.name },
  { input: el.region, message: msg.region },
  { input: el.price, message: msg.price },
  { input: el.num, message: msg.num },
  { input: el.rate, message: msg.rate },
  { input: el.desc, message: msg.desc },
];
const validInputs = () => {
  let isValid = false;
  requiredFields.map(({ input, message }) => {
    if (input.value.trim() === "") {
      message.innerHTML = `<i class="fas fa-exclamation-circle"></i>
                                    <span>必填!</span>`;
      message.style.display = "block";
    } else {
      message.style.display = "none";
      isValid = true;
    }
  });
  return isValid;
};
const getData = async () => {
  try {
    const res = await axios.get(
      "https://raw.githubusercontent.com/hexschool/js-training/main/travelApi.json"
    );
    return res.data.data;
  } catch (error) {
    console.log(error);
  }
};
const init = async () => {
  travelDatas = await getData();
  renderCards(travelDatas);
  const chartData = countC3Data(travelDatas);
  renderChart(chartData);
};
const creatCardHtml = (data) => {
  return data
    .map((item) => {
      return `<li class="ticket-card">
          <div class="ticket-card-img">
            <a href="#">
              <img
                src=${item.imgUrl}
                alt=${item.name}
              />
            </a>
            <div class="ticket-card-region">${item.area}</div>
            <div class="ticket-card-rank">${item.rate}</div>
          </div>
          <div class="ticket-card-content">
            <div>
              <h3>
                <a href="#" class="ticket-card-name">${item.name}</a>
              </h3>
              <p class="ticket-card-description">
                    ${item.description}
              </p>
            </div>
            <div class="ticket-card-info">
              <p class="ticket-card-num">
                <span>
                  <i class="fas fa-exclamation-circle"></i>
                </span>
                剩下最後 <span id="ticket-card-num"> ${item.group} </span> 組
              </p>
              <p class="ticket-card-price">
                TWD
                <span id="ticket-card-price">$${item.price}</span>
              </p>
            </div>
          </div>
        </li>`;
    })
    .join("");
};
const renderCards = (data) => {
  el.resultText.textContent = `本次搜尋共 ${data.length} 筆資料`;
  el.cardArea.innerHTML = creatCardHtml(data);
};
el.addBtn.addEventListener("click", () => {
  if (!validInputs()) return;
  let newObj = {
    id: Date.now(),
    name:el.name.value.trim(),
    imgUrl: el.imgUrl.value.trim(),
    area: el.region.value.trim(),
    description: el.desc.value.trim(),
    group: Number(el.num.value.trim()),
    price: Number(el.price.value.trim()),
    rate: Number(el.rate.value.trim()),
  };
  travelDatas.push(newObj);
  renderCards(travelDatas);
  const chartData = countC3Data(travelDatas);
  renderChart(chartData);
});
el.filterSearch.addEventListener("change", (e) => {
  let value = e.target.value;
  let filteredData =
    value === "全部地區"
      ? travelDatas
      : travelDatas.filter((item) => item.area === value);
  renderCards(filteredData);
  const chartData = countC3Data(filteredData);
  renderChart(chartData);
});

const countC3Data = (data) => {
  let chartData = data.reduce((obj, item) => {
    obj[item.area] = (obj[item.area] || 0) + 1;
    return obj;
  }, {});
  return Object.entries(chartData);
};
const renderChart = (data) => {
  if (!chart) {
    chart = c3.generate({
      bindto: "#chart",
      data: {
        columns: data,
        type: "donut",
        colors: {
          台北: "#26BFC7",
          台中: "#5151D3",
          高雄: "#E68619",
        },
      },
      donut: {
        title: "套票地區比重",
        label: { show: false },
        width: 15,
      },
      size: {
        width: 260,
        height: 260,
      },
    });
  } else {
    chart.load({
      unload: true,
      columns: data,
    });
  }
};
init();
