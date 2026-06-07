'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class communication_book_activities extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.communication_book_activity_type,{foreignKey:'type_id'})
    }
  }
  communication_book_activities.init({
    type_id: DataTypes.INTEGER,
    activity: DataTypes.STRING,
    school_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'communication_book_activities',
    tableName: 'communication_book_activities'
  });
  return communication_book_activities;
};