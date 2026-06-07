'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class communication_book_entries extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'teacher_id',as:'teacher'})
      this.belongsTo(models.StudentRecords,{foreignKey:"student_id",as:'student'})
      this.belongsTo(models.schools,{foreignKey:"school_id"})
    }
  }
  communication_book_entries.init({
    teacher_id: DataTypes.INTEGER,
    student_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    section_id: DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    activity: DataTypes.JSON,
    date:DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'communication_book_entries',
    tableName: 'communication_book_entries'

  });
  return communication_book_entries;
};