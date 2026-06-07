'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class section_has_subjects extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.sections,{foreignKey:'section_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.users,{foreignKey:'teacher_id'})
    }
  }
  section_has_subjects.init({
    section_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    teacher_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'section_has_subjects',
    tableName: 'section_has_subjects'

  });
  return section_has_subjects;
};