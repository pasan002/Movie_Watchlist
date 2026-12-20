export const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

/**
 * Validates and normalizes movie payload for creation or update.
 * @param {object} payload
 * @param {{ isUpdate?: boolean }} options
 */
export function validateMovieInput(payload, { isUpdate = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['Request body must be a JSON object.'], data: {} };
  }

  const errors = [];
  const data = {};

  // Title
  if (!isUpdate || 'title' in payload) {
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    if (!title) {
      errors.push('Title is required and must be a non-empty string.');
    } else {
      data.title = title;
    }
  }

  // Release Year
  if ('releaseYear' in payload) {
    if (payload.releaseYear === null || payload.releaseYear === '') {
      data.releaseYear = null;
    } else {
      const year = Number(payload.releaseYear);
      if (!Number.isInteger(year) || year < 1888 || year > 2100) {
        errors.push('Release year must be a valid integer between 1888 and 2100.');
      } else {
        data.releaseYear = year;
      }
    }
  } else if (!isUpdate) {
    data.releaseYear = null;
  }

  // Genre
  if ('genre' in payload) {
    if (payload.genre !== null && typeof payload.genre !== 'string') {
      errors.push('Genre must be a string.');
    } else {
      data.genre = payload.genre ? payload.genre.trim() : '';
    }
  } else if (!isUpdate) {
    data.genre = '';
  }

  // Duration (minutes)
  if ('duration' in payload) {
    if (payload.duration === null || payload.duration === '') {
      data.duration = null;
    } else {
      const duration = Number(payload.duration);
      if (!Number.isFinite(duration) || duration <= 0 || duration > 2000) {
        errors.push('Duration must be a positive number of minutes.');
      } else {
        data.duration = Math.round(duration);
      }
    }
  } else if (!isUpdate) {
    data.duration = null;
  }

  // Optional string fields
  for (const field of ['director', 'posterUrl', 'description', 'review']) {
    if (field in payload) {
      if (payload[field] !== null && typeof payload[field] !== 'string') {
        errors.push(`${field} must be a string.`);
      } else {
        data[field] = payload[field] ? payload[field].trim() : '';
      }
    } else if (!isUpdate) {
      data[field] = '';
    }
  }

  // Status
  if ('status' in payload) {
    const status = typeof payload.status === 'string' ? payload.status.trim().toUpperCase() : '';
    if (!VALID_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
    } else {
      data.status = status;
    }
  } else if (!isUpdate) {
    data.status = 'PLANNED';
  }

  // Rating (1 - 10)
  if ('rating' in payload) {
    if (payload.rating === null || payload.rating === '') {
      data.rating = null;
    } else {
      const rating = Number(payload.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
        errors.push('Rating must be a number between 1 and 10.');
      } else {
        data.rating = Math.round(rating * 10) / 10;
      }
    }
  } else if (!isUpdate) {
    data.rating = null;
  }

  // isFavorite
  if ('isFavorite' in payload) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean.');
    } else {
      data.isFavorite = payload.isFavorite;
    }
  } else if (!isUpdate) {
    data.isFavorite = false;
  }

  // watchedDate
  if ('watchedDate' in payload) {
    if (payload.watchedDate === null || payload.watchedDate === '') {
      data.watchedDate = null;
    } else if (typeof payload.watchedDate !== 'string' || Number.isNaN(Date.parse(payload.watchedDate))) {
      errors.push('watchedDate must be a valid date string.');
    } else {
      data.watchedDate = payload.watchedDate.slice(0, 10);
    }
  } else if (!isUpdate) {
    data.watchedDate = null;
  }

  return {
    valid: errors.length === 0,
    errors,
    data,
  };
}
