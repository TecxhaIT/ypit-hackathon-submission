'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class class_periods extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  class_periods.init({
    school_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    title: DataTypes.STRING,
    short_name: DataTypes.STRING,
    start_time: DataTypes.TIME,
    end_time: DataTypes.TIME,
    length: DataTypes.INTEGER,
    used_for_attendance: DataTypes.BOOLEAN,
    used_for_scheduling: DataTypes.BOOLEAN,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'class_periods',
    tableName: "class_periods"

  });
  return class_periods;
  }