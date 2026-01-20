const LAMBDA_IMG_RESIZE_HOST = process.env.LAMBDA_IMG_RESIZE_HOST;

function getAccessHeaders(add = []) {
  const h = new Headers();
  h.append("Content-Type", "application/json");
  h.append("Accept", "application/json");
  h.append("Host", LAMBDA_IMG_RESIZE_HOST);

  for (let header of add) {
    h.append(header.key, header.value);
  }

  return h;
}

export const invokeLambdaImgResize = async function (imgResizePayload) {
  try {
    const raw = JSON.stringify(imgResizePayload);

    const requestOptions = {
      method: "POST",
      headers: getAccessHeaders(),
      body: raw,
      redirect: "follow",
    };

    const response = await fetch(LAMBDA_IMG_RESIZE_HOST, requestOptions);

    if (response.status !== 200) {
      throw new Error(`Lambda Img Resize returned status ${response.status}`);
    }

    const result = await response.json();

    return result;
  } catch (err) {
    //console.error("Lambda Img Resize Error:", err);

    return null;
  }
};
