/* eslint-disable no-throw-literal */
const url = process.env.API_URL;
const emailUrl = process.env.EMAIL_API_URL;
const imageUrl = process.env.IMAGE_API_URL;

export const getAnnouncements = async() => {
  const res = await fetch(url);
  const json = await res.json();

  if(!res.ok) throw 'error, not retrieved';
  
  return json;
};

export const getAnnouncementById = async(id) => {
  const res = await fetch(`${url}/${id}`);
  const json = await res.json();
  if(!res.ok) throw 'error, not retrieved';

  return {
    id: json.id,
    side: json.side,
    title: json.title,
    body: json.body
  };
};

export const UNAUTHORIZED_EVENT = 'amphead:unauthorized';

// Announcement writes require an amphead login. The session cookie is
// httpOnly and set by the auth API, so it must be sent with the request.
const authedWrite = async(path, method, body) => {
  const res = await fetch(`${url}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });

  const json = await res.json().catch(() => ({}));

  if(!res.ok) {
    if(res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw {
      status: res.status,
      message: json.message || `Request failed (${res.status})`
    };
  }

  return json;
};

export const deleteAnnouncement = id => authedWrite(`/${id}`, 'DELETE');

export const postAnnouncement = announcement =>
  authedWrite('', 'POST', announcement);

export const updateAnnouncement = (id, announcement) =>
  authedWrite(`/${id}`, 'PUT', announcement);

export const sendMessage = async(message) => {
  const res = await fetch(emailUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(message)
  });

  const json = await res.json();
  if(!res.ok) throw json;

  return json;
};

export const getImages = async() => {
  const res = await fetch(imageUrl);
  const json = await res.json();
  
  if(!res.ok) throw 'error, not retrieved';
  
  return json;
};

export const getImageById = async(id) => {
  const res = await fetch(`${imageUrl}/${id}`);
  const json = await res.json();
  
  if(!res.ok) throw 'error, not retrieved';

  return {
    id: json.id,
    name: json.name,
    imageUrl: json.imageUrl,
    caption: json.caption,
    side: json.side
  };
};

export const deleteImage = async(id) => {
  const res = await fetch(`${imageUrl}/${id}`, {
    method: 'DELETE'
  });
  const json = await res.json();
  if(!res.ok) throw json;

  return json;
};

export const postImage = async(image) => {
  const res = await fetch(imageUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(image)
  });

  const json = await res.json();
  if(!res.ok) throw json;

  return json;
};

export const updateImage = async(id, image) => {
  const res = await fetch(`${imageUrl}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(image)
  });

  const json = await res.json();
  if(!res.ok) throw json;

  return json;
};
