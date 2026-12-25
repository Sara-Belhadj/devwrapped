function apiError(res, status, error, errors = {}) {
    return res.status(status).json({ error, errors });
}

function invalidFields(res, errors) {
    return apiError(res, 400, 'Please correct the invalid fields.', errors);
}

module.exports = { apiError, invalidFields };