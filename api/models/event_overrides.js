'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class event_overrides extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.events,{foreignKey:'event_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
    }
  }
  event_overrides.init({
    event_id: DataTypes.INTEGER,
    start_date: DataTypes.STRING,
    end_date: DataTypes.STRING,
    school_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'event_overrides',
  });
  return event_overrides;
};