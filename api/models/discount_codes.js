'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class discount_codes extends Model {
    static associate(models) {
      this.hasMany(models.discount_code_usages, { foreignKey: 'discount_code_id' });
    }
  }
  discount_codes.init({
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    type: {
      type: DataTypes.ENUM('percentage', 'fixed_amount'),
      allowNull: false
    },
    value: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    min_plan_level: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    max_uses: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    max_uses_per_owner: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    current_uses: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    valid_from: {
      type: DataTypes.DATE,
      allowNull: false
    },
    valid_until: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'discount_codes',
  });
  return discount_codes;
};
