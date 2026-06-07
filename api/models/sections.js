'use strict';
 
  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class sections extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      sections.belongsTo(models.schools,{foreignKey:'school_id',onDelete:'SET NULL'})
      sections.belongsTo(models.grade_levels,{foreignKey:'my_class_id',onDelete:'SET NULL'})
      sections.belongsTo(models.users,{foreignKey:'teacher_id',onDelete:'SET NULL'})
      sections.hasMany(models.StudentRecords,{foreignKey:'section_id'})
      sections.hasMany(models.section_has_subjects,{foreignKey:'section_id'})
    }
  }
  sections.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    my_class_id: DataTypes.INTEGER,
    teacher_id: DataTypes.INTEGER,
    active: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'sections',
    tableName: "Sections"

  });

return sections;
}