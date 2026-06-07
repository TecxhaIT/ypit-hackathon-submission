'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class subjects extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      subjects.belongsTo(models.schools,{foreignKey:'school_id',onDelete:'SET NULL'})
      subjects.belongsTo(models.grade_levels,{foreignKey:'my_class_id',onDelete:'SET NULL'})
      subjects.belongsTo(models.users,{foreignKey:'teacher_id',onDelete:'SET NULL'})
      subjects.hasMany(models.subject_learning_outcome,{foreignKey:'subject_id'})
      subjects.hasOne(models.subject_group_map,{foreignKey:'subject_id'})
      subjects.belongsTo(models.schoolType,{foreignKey:'school_type_id'})
      subjects.hasMany(models.section_has_subjects,{foreignKey:'subject_id',onDelete:'CASCADE'})

    }
  }
  subjects.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    slug: DataTypes.STRING,
    order_by:DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    teacher_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    school_type_id:DataTypes.INTEGER,
    country_name:DataTypes.STRING
  }, {
    sequelize,
    modelName: 'subjects',
    tableName: "Subjects"

  });
return subjects;
}