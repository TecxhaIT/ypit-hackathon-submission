'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class time_slots extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  time_slots.init({
    ttr_id: DataTypes.INTEGER,
    hour_from: DataTypes.TINYINT,
    min_from: DataTypes.STRING,
    meridian_from: DataTypes.STRING,
    hour_to: DataTypes.TINYINT,
    min_to: DataTypes.STRING,
    meridian_to: DataTypes.STRING,
    time_from: DataTypes.STRING,
    time_to: DataTypes.STRING,
    timestamp_from: DataTypes.STRING,
    timestamp_to: DataTypes.STRING,
    full: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'time_slots',
    tableName: "time_slots"

  });
return time_slots;
}