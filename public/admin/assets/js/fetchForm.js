function sendData(url, data, method = "POST") {
  console.log(data);
  fetch(`${url}`, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log(data);
    });
}
