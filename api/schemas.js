const { assertSchema } = require('./assertions');

// IDs are ULID strings on the current API and numbers on older versions
const PRODUCT = { id: 'string|number', name: 'string', price: 'number', description: '?string' };
const NAMED_ITEM = { id: 'string|number', name: 'string' };
const LOGIN_RESPONSE = { access_token: 'string', token_type: 'string', expires_in: 'number' };

function assertProductSchema(product) {
  assertSchema(product, PRODUCT, `product ${product?.id}`);
}

module.exports = { PRODUCT, NAMED_ITEM, LOGIN_RESPONSE, assertProductSchema };
