// Схема маршрута. Названия, тексты и места точек берутся из списка остановок в index.html,
// поэтому новую остановку достаточно добавить туда.
const map = document.querySelector("#map");
const stops = [...document.querySelectorAll("#stops li")];
let current = 0;

function shape(parent, tag, attributes, text = "") {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.textContent = text;
  parent.append(element);
  return element;
}

const points = stops.map((stop, index) => {
  const x = Number(stop.dataset.x);
  const y = Number(stop.dataset.y);
  const name = stop.querySelector("h3").textContent;
  const toRight = stop.dataset.side === "right";

  const point = shape(map, "g", { class: "point", tabindex: 0, role: "button", "aria-label": name });
  shape(point, "circle", { cx: x, cy: y, r: 14 });
  shape(point, "text", { class: "number", x, y: y + 5 }, index + 1);
  shape(point, "text", {
    class: "name",
    x: toRight ? x + 24 : x - 24,
    y: y + 6,
    "text-anchor": toRight ? "start" : "end",
  }, name);

  point.addEventListener("click", () => showStop(index));
  point.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    showStop(index);
  });
  return point;
});

function showStop(index) {
  current = index;
  points.forEach((point, i) => {
    point.classList.toggle("current", i === index);
    point.setAttribute("aria-pressed", i === index);
  });
  document.querySelector("#stop-title").textContent = stops[index].querySelector("h3").textContent;
  document.querySelector("#stop-text").textContent = stops[index].querySelector("p").textContent;
  document.querySelector("#next").textContent =
    index === stops.length - 1 ? "Вернуться к началу" : "Следующая остановка";
}

document.querySelector("#next").addEventListener("click", () => showStop((current + 1) % stops.length));
showStop(0);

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
