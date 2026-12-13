/**
 * Migration 1: users, shops, price_rules.
 * Money is stored as whole paise (integer), never decimals.
 */
export const up = (pgm) => {
  pgm.createTable('users', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    name: { type: 'text', notNull: true },
    phone: { type: 'text', unique: true },
    email: { type: 'text', unique: true },
    role: { type: 'text', notNull: true, default: 'student' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });
  pgm.addConstraint('users', 'users_role_check', {
    check: "role IN ('student', 'shopkeeper', 'admin')",
  });
  // A user must be reachable by at least one of phone or email.
  pgm.addConstraint('users', 'users_contact_check', {
    check: 'phone IS NOT NULL OR email IS NOT NULL',
  });

  pgm.createTable('shops', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    name: { type: 'text', notNull: true },
    owner_id: { type: 'uuid', notNull: true, references: 'users', onDelete: 'RESTRICT' },
    location: { type: 'text' },
    is_open: { type: 'boolean', notNull: true, default: false },
    payout_account_ref: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });
  pgm.createIndex('shops', 'owner_id');

  pgm.createTable('price_rules', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    shop_id: { type: 'uuid', notNull: true, references: 'shops', onDelete: 'CASCADE' },
    colour: { type: 'boolean', notNull: true },
    sides: { type: 'text', notNull: true },
    price_per_page_paise: { type: 'integer', notNull: true },
  });
  pgm.addConstraint('price_rules', 'price_rules_sides_check', {
    check: "sides IN ('single', 'double')",
  });
  pgm.addConstraint('price_rules', 'price_rules_price_check', {
    check: 'price_per_page_paise >= 0',
  });
  // One price per shop / colour / sides combination.
  pgm.addConstraint('price_rules', 'price_rules_unique_combo', {
    unique: ['shop_id', 'colour', 'sides'],
  });
};

export const down = (pgm) => {
  pgm.dropTable('price_rules');
  pgm.dropTable('shops');
  pgm.dropTable('users');
};
