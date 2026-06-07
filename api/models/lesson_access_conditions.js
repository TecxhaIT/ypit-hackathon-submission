'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class lesson_access_conditions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.module_lessons, { foreignKey: 'lesson_id' });
    }
  }
  lesson_access_conditions.init({
    type: DataTypes.STRING,
    operator: DataTypes.STRING,
    value: DataTypes.STRING,
    reference_id: DataTypes.INTEGER,
    lesson_id: DataTypes.INTEGER,
    course_id: DataTypes.INTEGER,
    module_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'lesson_access_conditions',
  });
  return lesson_access_conditions;
};