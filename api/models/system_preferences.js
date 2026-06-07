'use strict';
 const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class system_preferences extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  system_preferences.init({
    school_id: DataTypes.INTEGER,
    maintenance_status: DataTypes.INTEGER,
    maintenance_message: DataTypes.STRING,
    allow_email: DataTypes.INTEGER,
    notify_email: DataTypes.STRING,
    half_day_minutes: DataTypes.INTEGER,
    full_day_minutes: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'system_preferences',
    tableName: "system_preferences"

  });

return system_preferences;
}