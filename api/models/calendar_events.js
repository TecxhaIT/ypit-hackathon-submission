'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class calendar_events extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  calendar_events.init({
    school_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    title: DataTypes.STRING,
    description: DataTypes.STRING,
    type:DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'calendar_events',
    tableName: "calendar_events"

  });
  return calendar_events;
  }