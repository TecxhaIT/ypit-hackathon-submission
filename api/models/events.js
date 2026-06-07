'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class events extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.hasMany(models.event_overrides,{foreignKey:'event_id'})
    }
  }
  events.init({
    name: DataTypes.STRING,
    description: DataTypes.STRING,
    type: DataTypes.STRING,
    start_date: DataTypes.STRING,
    end_date: DataTypes.STRING,
    active:DataTypes.BOOLEAN,
    owner_id:DataTypes.INTEGER,
    school_id:DataTypes.INTEGER,
    country_name:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'events',
  });
  return events;
};