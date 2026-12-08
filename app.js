// Only progressive enhancement: remote photograph fallback.
const photo = document.querySelector('#portrait');
if (photo) {
  function handlePhotoError() {
    if (photo.dataset.retried !== 'true') {
      photo.dataset.retried = 'true';
      photo.src = photo.dataset.original;
    } else {
      photo.hidden = true;
      document.querySelector('.photo-error').hidden = false;
    }
  }
  photo.addEventListener('error', handlePhotoError);
  if (photo.complete && !photo.naturalWidth && photo.currentSrc) handlePhotoError();
}
