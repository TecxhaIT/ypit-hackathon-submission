'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class communication_book_activity_type extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.hasMany(models.communication_book_activities,{foreignKey:'type_id'})
    }
  }
  communication_book_activity_type.init({
    name: DataTypes.STRING,
    icon: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'communication_book_activity_type',
    tableName: 'communication_book_activity_types'
  });
  return communication_book_activity_type;
};