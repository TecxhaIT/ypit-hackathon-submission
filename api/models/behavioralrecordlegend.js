'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class BehavioralRecordLegend extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  BehavioralRecordLegend.init({
    label: DataTypes.STRING,
    description:DataTypes.STRING,
    sort:DataTypes.INTEGER,
    school_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'BehavioralRecordLegend',
  });
  return BehavioralRecordLegend;
};