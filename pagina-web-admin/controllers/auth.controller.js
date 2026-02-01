exports.login = (req, res) => {
  const { usuario, password } = req.body;

  if (usuario === "admin" && password === "1234") {
    res.json({ ok: true });
  } else {
    res.json({ ok: false });
  }
};
