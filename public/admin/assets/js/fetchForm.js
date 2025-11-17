function sendData(url, data, method = "POST") {
  fetch(`${url}`, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.code == "success") {
        console.log(data.message);
      }

      if (data.code == "error") {
        console.log(data.message);
      }
    });
}
