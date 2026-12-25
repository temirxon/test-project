// Карта неба. Координаты звёзд настоящие: [прямое восхождение в часах, склонение в градусах]
const constellations = [
  {
    name: "Большая Медведица",
    labelAbove: true,
    stars: [[11.06, 61.75], [11.03, 56.38], [11.9, 53.69], [12.26, 57.03], [12.9, 55.96], [13.4, 54.93], [13.79, 49.31]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
  },
  {
    name: "Малая Медведица",
    stars: [[2.53, 89.26], [17.54, 86.59], [16.77, 82.04], [15.73, 77.79], [16.29, 75.76], [15.35, 71.83], [14.85, 74.16]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    name: "Кассиопея",
    stars: [[0.15, 59.15], [0.68, 56.54], [0.95, 60.72], [1.43, 60.24], [1.91, 63.67]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    name: "Цефей",
    stars: [[21.31, 62.59], [21.48, 70.56], [23.66, 77.63], [22.83, 66.2], [22.18, 58.2]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  { name: "Капелла", stars: [[5.28, 46]], lines: [] },
];

const RADIUS = 250;
const LOWEST_DECLINATION = 40;
// Звёздное время в полночь в середине января, в часах
const SIDEREAL_MIDNIGHT = 7.75;

const map = document.querySelector("#sky-map");
const hourInput = document.querySelector("#hour");
const hourText = document.querySelector("#hour-text");

function shape(tag, attributes, text = "") {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  map.append(element);
}

// Переводит координаты звезды в точку на карте для выбранного часа
function position([rightAscension, declination], hour) {
  const angle = ((SIDEREAL_MIDNIGHT + hour - 24 - rightAscension) * Math.PI) / 12;
  const distance = ((90 - declination) / (90 - LOWEST_DECLINATION)) * RADIUS;
  return { x: -distance * Math.sin(angle), y: -distance * Math.cos(angle) };
}

function drawSky() {
  const hour = Number(hourInput.value);
  const minutes = hour % 1 ? "30" : "00";
  const time = `${String(Math.floor(hour) % 24).padStart(2, "0")}:${minutes}`;
  hourText.textContent = time;
  hourInput.setAttribute("aria-valuetext", time);

  map.replaceChildren();
  shape("circle", { class: "map-disc", r: RADIUS });
  for (const part of [0.25, 0.5, 0.75]) shape("circle", { class: "map-ring", r: RADIUS * part });

  for (const { name, stars, lines, labelAbove } of constellations) {
    const points = stars.map((star) => position(star, hour));
    for (const [from, to] of lines) {
      shape("line", { class: "map-line", x1: points[from].x, y1: points[from].y, x2: points[to].x, y2: points[to].y });
    }
    for (const { x, y } of points) shape("circle", { class: "map-star", cx: x, cy: y, r: 4.5 });

    const middle = points.reduce((sum, { x }) => sum + x, 0) / points.length;
    const heights = points.map(({ y }) => y);
    // Сдвигаем подпись к центру, если она не помещается в круг
    const labelY = labelAbove ? Math.min(...heights) - 14 : Math.max(...heights) + 22;
    const limit = Math.sqrt(RADIUS ** 2 - labelY ** 2) - name.length * 4.5 - 10;
    const labelX = Math.max(-limit, Math.min(limit, middle));
    shape("text", { class: "map-label", x: labelX, y: labelY }, name);
  }

  const pole = position([2.53, 89.26], hour);
  shape("circle", { class: "map-pole", cx: pole.x, cy: pole.y, r: 7 });
}

hourInput.addEventListener("input", drawSky);
drawSky();

// Форма учебная: данные никуда не уходят, мы только показываем ответ
const form = document.querySelector("#join-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get("name").trim();
  const message = document.querySelector("#form-message");
  message.textContent = name
    ? `${name}, вы выбрали ${data.get("day")}. Это учебная форма, заявка никуда не отправлена.`
    : "Напишите имя, чтобы записаться.";
});
