process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const DOMAIN = process.env.AUTH_HOST;

export const getUrl = function (path) {
  return `https://${DOMAIN}${path}`;
};

function getAccessHeaders(accessToken, add = []) {
  const h = new Headers();
  h.append("Content-Type", "application/json");
  h.append("Accept", "application/json");
  h.append("Authorization", `Bearer ${accessToken}`);

  for (let header of add) {
    h.append(header.key, header.value);
  }

  return h;
}

export const registerUser = async function (
  firstName,
  lastName,
  email,
  password
) {
  const raw = JSON.stringify({
    organizationId: process.env.AUTH_ORG_ID,
    username: email,
    human: {
      profile: {
        givenName: firstName,
        familyName: lastName,
        preferredLanguage: "en",
      },
      email: {
        email: email,
        isVerified: true,
      },
      password: {
        password: password,
        changeRequired: false,
      },
    },
  });

  const requestOptions = {
    method: "POST",
    headers: getAccessHeaders(process.env.AUTH_MANAGER_PAT),
    body: raw,
    redirect: "follow",
  };

  try {
    const response = await fetch(getUrl("/v2/users/new"), requestOptions);

    const result = await response.json();

    //console.log("Create User response:", result);

    if ("code" in result) {
      throw new Error(`Error registering user: ${result.message}`);
    }

    await addUserToProject(result.id);

    return result;
  } catch (err) {
    console.error("Register User Error:", err);

    return null;
  }
};

export const addUserToProject = async function (userId) {
  const raw = JSON.stringify({
    projectId: process.env.AUTH_PROJ_ID,
    roleKeys: [],
  });

  const requestOptions = {
    method: "POST",
    headers: getAccessHeaders(process.env.AUTH_MANAGER_PAT, [
      { key: "x-zitadel-orgid", value: process.env.AUTH_ORG_ID },
    ]),
    body: raw,
    redirect: "follow",
  };

  try {
    const response = await fetch(
      getUrl(`/management/v1/users/${userId}/grants`),
      requestOptions
    );

    const result = await response.json();

    if (!result.userGrantId) {
      throw new Error(`Error granting user to project: ${result}`);
    }

    return result;
  } catch (err) {
    console.error("Grant User Error:", err);

    return null;
  }
};
