'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class school_principal extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:"user_id"})
      this.belongsTo(models.schools,{foreignKey:"school_id"})
    }
  }
  school_principal.init({
    user_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    owner_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'school_principal',
    tableName: 'school_principals'

  });
  return school_principal;
};