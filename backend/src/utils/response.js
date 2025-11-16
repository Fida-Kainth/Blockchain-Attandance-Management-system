export const success = (res, data = null, message = "OK", status = 200) => {
  return res.status(status).json({ success: true, message, data });
};

export const failure = (
  res,
  message = "Something went wrong",
  status = 500,
  details = null
) => {
  return res.status(status).json({ success: false, message, details });
};


